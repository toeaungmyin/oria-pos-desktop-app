import type { ProductIndexPayload } from '@shared/product/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import {
  ProductEntity,
  ProductVariantEntity,
  type StoreProductInput,
  type UpdateProductInput
} from './product.entity'

const activeProductFilter = { deleted_at: null } as const
const activeVariantFilter = { deleted_at: null } as const

const productInclude = {
  category: {
    select: { name: true }
  },
  attribute_keys: {
    orderBy: { position: 'asc' as const }
  },
  variants: {
    where: activeVariantFilter,
    include: {
      attribute_values: {
        include: {
          attribute_key: {
            select: { name: true }
          }
        }
      }
    }
  }
} as const

export interface IProductRepository {
  findAll(options?: ProductIndexPayload): Promise<{ records: ProductEntity[]; total: number }>
  findById(id: string): Promise<ProductEntity | null>
  findByName(name: string): Promise<ProductEntity | null>
  findVariantBySku(sku: string): Promise<ProductVariantEntity | null>
  create(input: StoreProductInput): Promise<ProductEntity>
  update(id: string, input: UpdateProductInput): Promise<ProductEntity>
  delete(id: string): Promise<void>
}

export class PrismaProductRepository implements IProductRepository {
  async findAll(
    options?: ProductIndexPayload
  ): Promise<{ records: ProductEntity[]; total: number }> {
    const search = options?.search
    const categoryId = options?.category_id
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'name'
    const sortOrder = options?.sortOrder ?? 'asc'

    const where: any = {
      ...activeProductFilter,
      ...(categoryId ? { category_id: categoryId } : {})
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        {
          variants: {
            some: {
              sku: { contains: search },
              ...activeVariantFilter
            }
          }
        }
      ]
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.product.count({ where })

    let orderBy: any = { name: 'asc' }
    if (sortBy === 'name') {
      orderBy = { name: sortOrder }
    } else if (sortBy === 'status') {
      orderBy = { status: sortOrder }
    } else if (sortBy === 'unit_of_measure') {
      orderBy = { unit_of_measure: sortOrder }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    }

    const records = await client.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((record) => ProductEntity.fromRecord(record as any)),
      total
    }
  }

  async findById(id: string): Promise<ProductEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .product.findFirst({
        where: { id, ...activeProductFilter },
        include: productInclude
      })

    return record ? ProductEntity.fromRecord(record as any) : null
  }

  async findByName(name: string): Promise<ProductEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .product.findFirst({
        where: {
          name: { equals: name },
          ...activeProductFilter
        },
        include: productInclude
      })

    return record ? ProductEntity.fromRecord(record as any) : null
  }

  async findVariantBySku(sku: string): Promise<ProductVariantEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .productVariant.findFirst({
        where: {
          sku: { equals: sku },
          ...activeVariantFilter
        }
      })

    return record ? ProductVariantEntity.fromRecord(record as any) : null
  }

  async create(input: StoreProductInput): Promise<ProductEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    const record = await client.$transaction(async (tx) => {
      // 1. Create product
      const product = await tx.product.create({
        data: {
          name: input.name.trim(),
          description: input.description?.trim() || null,
          status: input.status,
          tax_rate: input.tax_rate,
          unit_of_measure: input.unit_of_measure.trim(),
          category_id: input.category_id
        }
      })

      // 2. Create attribute keys for this product
      const keyIdMap = new Map<string, string>() // name -> id
      for (const key of input.attribute_keys) {
        const created = await (tx as any).productAttributeKey.create({
          data: {
            name: key.name.trim(),
            position: key.position,
            product_id: product.id
          }
        })
        keyIdMap.set(key.name.trim(), created.id)
      }

      // 3. Create variants with their attribute values
      for (const v of input.variants) {
        const createdVariant = await tx.productVariant.create({
          data: {
            sku: v.sku.trim(),
            selling_price: v.selling_price,
            cost_price: v.cost_price,
            product_id: product.id
          }
        })

        for (const av of v.attribute_values) {
          await (tx as any).productVariantAttributeValue.create({
            data: {
              value: av.value.trim(),
              variant_id: createdVariant.id,
              attribute_key_id: av.key_id
            }
          })
        }
      }

      // 4. Return full product
      return await tx.product.findUniqueOrThrow({
        where: { id: product.id },
        include: productInclude
      })
    })

    return ProductEntity.fromRecord(record as any)
  }

  async update(id: string, input: UpdateProductInput): Promise<ProductEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    const record = await client.$transaction(async (tx) => {
      // 1. Update product base fields
      await tx.product.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          description:
            input.description !== undefined ? input.description?.trim() || null : undefined,
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.tax_rate !== undefined ? { tax_rate: input.tax_rate } : {}),
          ...(input.unit_of_measure !== undefined
            ? { unit_of_measure: input.unit_of_measure.trim() }
            : {}),
          ...(input.category_id !== undefined ? { category_id: input.category_id } : {})
        }
      })

      // 2. Sync attribute keys if provided
      if (input.attribute_keys !== undefined) {
        const existingKeys = await (tx as any).productAttributeKey.findMany({
          where: { product_id: id }
        })

        const inputKeyIds = input.attribute_keys
          .map((k) => k.id)
          .filter((kid): kid is string => !!kid)

        // Delete keys that are no longer in the input
        const keysToDelete = existingKeys.filter(
          (ek: any) => !inputKeyIds.includes(ek.id)
        )
        if (keysToDelete.length > 0) {
          await (tx as any).productAttributeKey.deleteMany({
            where: { id: { in: keysToDelete.map((k: any) => k.id) } }
          })
        }

        // Upsert keys
        for (const key of input.attribute_keys) {
          if (key.id) {
            await (tx as any).productAttributeKey.update({
              where: { id: key.id },
              data: { name: key.name.trim(), position: key.position }
            })
          } else {
            await (tx as any).productAttributeKey.create({
              data: {
                name: key.name.trim(),
                position: key.position,
                product_id: id
              }
            })
          }
        }
      }

      // 3. Sync variants if provided
      if (input.variants !== undefined) {
        const existingVariants = await tx.productVariant.findMany({
          where: { product_id: id, ...activeVariantFilter }
        })

        const inputVariantIds = input.variants
          .map((v) => v.id)
          .filter((vid): vid is string => !!vid)

        // Soft-delete variants not in input
        const variantsToSoftDelete = existingVariants.filter(
          (ev) => !inputVariantIds.includes(ev.id)
        )
        if (variantsToSoftDelete.length > 0) {
          await tx.productVariant.updateMany({
            where: { id: { in: variantsToSoftDelete.map((v) => v.id) } },
            data: { deleted_at: new Date() }
          })
        }

        // Upsert variants
        for (const variant of input.variants) {
          if (variant.id) {
            // Update existing variant
            await tx.productVariant.update({
              where: { id: variant.id },
              data: {
                sku: variant.sku.trim(),
                selling_price: variant.selling_price,
                cost_price: variant.cost_price
              }
            })

            // Re-sync attribute values: delete all then recreate
            await (tx as any).productVariantAttributeValue.deleteMany({
              where: { variant_id: variant.id }
            })
            for (const av of variant.attribute_values) {
              await (tx as any).productVariantAttributeValue.create({
                data: {
                  value: av.value.trim(),
                  variant_id: variant.id,
                  attribute_key_id: av.key_id
                }
              })
            }
          } else {
            // Create new variant
            const createdVariant = await tx.productVariant.create({
              data: {
                sku: variant.sku.trim(),
                selling_price: variant.selling_price,
                cost_price: variant.cost_price,
                product_id: id
              }
            })

            for (const av of variant.attribute_values) {
              await (tx as any).productVariantAttributeValue.create({
                data: {
                  value: av.value.trim(),
                  variant_id: createdVariant.id,
                  attribute_key_id: av.key_id
                }
              })
            }
          }
        }
      }

      // 4. Return updated product
      return await tx.product.findUniqueOrThrow({
        where: { id },
        include: productInclude
      })
    })

    return ProductEntity.fromRecord(record as any)
  }

  async delete(id: string): Promise<void> {
    const client = DatabaseEngine.getInstance().getClient()
    const now = new Date()

    await client.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: { deleted_at: now }
      })

      await tx.productVariant.updateMany({
        where: { product_id: id, deleted_at: null },
        data: { deleted_at: now }
      })
    })
  }
}
