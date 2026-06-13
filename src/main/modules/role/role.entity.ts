import type { RoleDTO, RolePermissionSummary } from '@shared/role/types'

type RolePermissionRecord = {
  permission: {
    id: string
    name: string
    deleted_at: Date | null
  }
  deleted_at: Date | null
}

type RoleRecord = {
  id: string
  name: string
  description: string | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  permissions?: RolePermissionRecord[]
}

/** Domain role model detached from Prisma ORM structures. */
export class RoleEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly permission_ids: string[],
    public readonly permissions: RolePermissionSummary[],
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly deleted_at: Date | null
  ) {}

  static fromRecord(record: RoleRecord): RoleEntity {
    const activePermissions =
      record.permissions?.filter(
        (entry) => entry.deleted_at === null && entry.permission.deleted_at === null
      ) ?? []

    const permissions = activePermissions.map((entry) => ({
      id: entry.permission.id,
      name: entry.permission.name
    }))

    return new RoleEntity(
      record.id,
      record.name,
      record.description,
      permissions.map((permission) => permission.id),
      permissions,
      record.created_at,
      record.updated_at,
      record.deleted_at
    )
  }

  toDTO(): RoleDTO {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      permission_ids: this.permission_ids,
      permissions: this.permissions,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null
    }
  }
}

export type StoreRoleInput = {
  name: string
  description: string | null
  permission_ids: string[]
}

export type UpdateRoleInput = {
  name?: string
  description?: string | null
  permission_ids?: string[]
}
