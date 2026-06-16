import type { CategoryDTO } from '@shared/category/types'

type CategoryRecord = {
  id: string
  name: string
  parent_id: string | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  parent?: {
    name: string
  } | null
}

/** Domain category model detached from Prisma structures. */
export class CategoryEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly parent_id: string | null,
    public readonly parent_name: string | null,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: CategoryRecord): CategoryEntity {
    return new CategoryEntity(
      record.id,
      record.name,
      record.parent_id,
      record.parent?.name ?? null,
      record.deleted_at,
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): CategoryDTO {
    return {
      id: this.id,
      name: this.name,
      parent_id: this.parent_id,
      parent_name: this.parent_name,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null
    }
  }
}

export type StoreCategoryInput = {
  name: string
  parent_id: string | null
}

export type UpdateCategoryInput = {
  name?: string
  parent_id?: string | null
}
