import { z } from 'zod'
import type {
  StoreProductPayload,
  UpdateProductPayload,
  ProductDTO,
  ProductIndexPayload,
  PaginatedProducts
} from '@shared/product/types'
import { storeProductSchema, updateProductSchema, productIdSchema } from '@shared/product/schemas'
import type { IProductRepository } from './product.repository'
import { DatabaseEngine } from '../../core/DatabaseEngine'

export class ProductValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ProductValidationError'
  }
}

export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Product with id ${id} was not found.`)
    this.name = 'ProductNotFoundError'
  }
}

export class ProductNameAlreadyExistsError extends Error {
  constructor(name: string) {
    super(`A product with name "${name}" already exists.`)
    this.name = 'ProductNameAlreadyExistsError'
  }
}

export class SkuAlreadyExistsError extends Error {
  constructor(sku: string) {
    super(`A product variant with SKU "${sku}" already exists.`)
    this.name = 'SkuAlreadyExistsError'
  }
}

export class CategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`Category with id ${id} was not found.`)
    this.name = 'CategoryNotFoundError'
  }
}

export class ProductService {
  constructor(private readonly productRepository: IProductRepository) {}

  async index(payload?: ProductIndexPayload): Promise<PaginatedProducts> {
    const { records, total } = await this.productRepository.findAll(payload)
    const dtos = records.map((product) => product.toDTO())
    return {
      products: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<ProductDTO> {
    const parsed = this.parse(productIdSchema, { id })
    const product = await this.productRepository.findById(parsed.id)

    if (!product) {
      throw new ProductNotFoundError(parsed.id)
    }

    return product.toDTO()
  }

  async store(payload: StoreProductPayload): Promise<ProductDTO> {
    const input = this.parse(storeProductSchema, payload)
    const name = input.name.trim()

    // 1. Check for duplicate name
    const existingName = await this.productRepository.findByName(name)
    if (existingName) {
      throw new ProductNameAlreadyExistsError(name)
    }

    // 2. Verify category exists
    const category = await DatabaseEngine.getInstance()
      .getClient()
      .category.findFirst({
        where: { id: input.category_id, deleted_at: null }
      })
    if (!category) {
      throw new CategoryNotFoundError(input.category_id)
    }

    // 3. Verify SKUs are unique
    const uniqueSkusInPayload = new Set<string>()
    for (const variant of input.variants) {
      const sku = variant.sku.trim()
      if (uniqueSkusInPayload.has(sku)) {
        throw new ProductValidationError(`Duplicate SKU "${sku}" in creation list.`)
      }
      uniqueSkusInPayload.add(sku)

      const existingVariant = await this.productRepository.findVariantBySku(sku)
      if (existingVariant) {
        throw new SkuAlreadyExistsError(sku)
      }
    }

    const product = await this.productRepository.create({
      name,
      description: input.description,
      status: input.status,
      tax_rate: input.tax_rate,
      unit_of_measure: input.unit_of_measure,
      category_id: input.category_id,
      attribute_keys: input.attribute_keys ?? [],
      variants: input.variants
    })

    return product.toDTO()
  }

  async update(payload: UpdateProductPayload): Promise<ProductDTO> {
    const input = this.parse(updateProductSchema, payload)
    const existing = await this.productRepository.findById(input.id)

    if (!existing) {
      throw new ProductNotFoundError(input.id)
    }

    // 1. Check duplicate name if changing
    if (input.name !== undefined) {
      const name = input.name.trim()
      const nameOwner = await this.productRepository.findByName(name)
      if (nameOwner && nameOwner.id !== input.id) {
        throw new ProductNameAlreadyExistsError(name)
      }
    }

    // 2. Verify category if changing
    if (input.category_id !== undefined) {
      const category = await DatabaseEngine.getInstance()
        .getClient()
        .category.findFirst({
          where: { id: input.category_id, deleted_at: null }
        })
      if (!category) {
        throw new CategoryNotFoundError(input.category_id)
      }
    }

    // 3. Validate SKUs if variants are provided
    if (input.variants !== undefined) {
      const uniqueSkusInPayload = new Set<string>()
      for (const variant of input.variants) {
        const sku = variant.sku.trim()
        if (uniqueSkusInPayload.has(sku)) {
          throw new ProductValidationError(`Duplicate SKU "${sku}" in update list.`)
        }
        uniqueSkusInPayload.add(sku)

        const existingVariant = await this.productRepository.findVariantBySku(sku)
        if (
          existingVariant &&
          existingVariant.product_id !== input.id &&
          existingVariant.id !== variant.id
        ) {
          throw new SkuAlreadyExistsError(sku)
        }
      }
    }

    const product = await this.productRepository.update(input.id, {
      name: input.name,
      description: input.description,
      status: input.status,
      tax_rate: input.tax_rate,
      unit_of_measure: input.unit_of_measure,
      category_id: input.category_id,
      attribute_keys: input.attribute_keys,
      variants: input.variants
    })

    return product.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsed = this.parse(productIdSchema, { id })
    const existing = await this.productRepository.findById(parsed.id)

    if (!existing) {
      throw new ProductNotFoundError(parsed.id)
    }

    await this.productRepository.delete(parsed.id)
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ProductValidationError(message)
    }

    return result.data
  }
}
