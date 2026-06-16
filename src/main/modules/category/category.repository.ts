import type { CategoryIndexPayload } from '@shared/category/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { CategoryEntity, type StoreCategoryInput, type UpdateCategoryInput } from './category.entity'

const activeCategoryFilter = { deleted_at: null } as const

const categoryInclude = {
  parent: {
    select: {
      name: true
    }
  }
} as const

export interface ICategoryRepository {
  findAll(options?: CategoryIndexPayload): Promise<{ records: CategoryEntity[]; total: number }>
  findById(id: string): Promise<CategoryEntity | null>
  findByName(name: string): Promise<CategoryEntity | null>
  create(input: StoreCategoryInput): Promise<CategoryEntity>
  update(id: string, input: UpdateCategoryInput): Promise<CategoryEntity>
  delete(id: string): Promise<void>
  hasActiveChildren(id: string): Promise<boolean>
  hasActiveProducts(id: string): Promise<boolean>
}

/** Prisma-backed repository — the only layer permitted to query database directly. */
export class PrismaCategoryRepository implements ICategoryRepository {
  async findAll(options?: CategoryIndexPayload): Promise<{ records: CategoryEntity[]; total: number }> {
    const search = options?.search
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'name'
    const sortOrder = options?.sortOrder ?? 'asc'

    const where = {
      ...activeCategoryFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { parent: { name: { contains: search } } }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    // Count matching records
    const total = await client.category.count({ where })

    // Build Prisma order by structure
    let orderBy: any = { name: 'asc' }
    if (sortBy === 'name') {
      orderBy = { name: sortOrder }
    } else if (sortBy === 'parent_name') {
      orderBy = { parent: { name: sortOrder } }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    }

    const records = await client.category.findMany({
      where,
      include: categoryInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((record) => CategoryEntity.fromRecord(record)),
      total
    }
  }

  async findById(id: string): Promise<CategoryEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .category.findFirst({
        where: { id, ...activeCategoryFilter },
        include: categoryInclude
      })

    return record ? CategoryEntity.fromRecord(record) : null
  }

  async findByName(name: string): Promise<CategoryEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .category.findFirst({
        where: {
          name: { equals: name },
          ...activeCategoryFilter
        },
        include: categoryInclude
      })

    return record ? CategoryEntity.fromRecord(record) : null
  }

  async create(input: StoreCategoryInput): Promise<CategoryEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .category.create({
        data: {
          name: input.name.trim(),
          parent_id: input.parent_id
        },
        include: categoryInclude
      })

    return CategoryEntity.fromRecord(record)
  }

  async update(id: string, input: UpdateCategoryInput): Promise<CategoryEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .category.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.parent_id !== undefined ? { parent_id: input.parent_id } : {})
        },
        include: categoryInclude
      })

    return CategoryEntity.fromRecord(record)
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .category.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }

  async hasActiveChildren(id: string): Promise<boolean> {
    const count = await DatabaseEngine.getInstance()
      .getClient()
      .category.count({
        where: {
          parent_id: id,
          ...activeCategoryFilter
        }
      })
    return count > 0
  }

  async hasActiveProducts(id: string): Promise<boolean> {
    const count = await DatabaseEngine.getInstance()
      .getClient()
      .product.count({
        where: {
          category_id: id,
          ...activeCategoryFilter
        }
      })
    return count > 0
  }
}
