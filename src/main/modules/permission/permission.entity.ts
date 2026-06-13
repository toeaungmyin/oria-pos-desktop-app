import type { PermissionDTO } from '@shared/permission/types'

type PermissionRecord = {
  id: string
  name: string
  description: string | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
}

/** Domain permission model detached from Prisma ORM structures. */
export class PermissionEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly deleted_at: Date | null
  ) {}

  static fromRecord(record: PermissionRecord): PermissionEntity {
    return new PermissionEntity(
      record.id,
      record.name,
      record.description,
      record.created_at,
      record.updated_at,
      record.deleted_at
    )
  }

  toDTO(): PermissionDTO {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null
    }
  }
}

export type StorePermissionInput = {
  name: string
  description: string | null
}

export type UpdatePermissionInput = {
  name?: string
  description?: string | null
}
