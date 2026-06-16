import type { AuthUser } from '@shared/auth/types'

type PermissionRecord = {
  name: string
  deleted_at: Date | null
}

type RolePermissionRecord = {
  permission: PermissionRecord
}

type RoleRecord = {
  name: string
  deleted_at: Date | null
  permissions: RolePermissionRecord[]
}

type UserRoleRecord = {
  role: RoleRecord
}

export type AuthUserRecord = {
  id: string
  name: string
  email: string | null
  username: string
  phone_number: string | null
  password: string
  last_login_at: Date | null
  created_at: Date
  deleted_at: Date | null
  roles: UserRoleRecord[]
  mfa_enabled: boolean
  mfa_secret: string | null
}

/**
 * Authenticated user domain model. Holds the password hash for verification but
 * never leaks it through {@link toAuthUser}, which produces the renderer-safe
 * projection.
 */
export class AuthenticatedUser {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string | null,
    public readonly username: string,
    public readonly phone_number: string | null,
    public readonly passwordHash: string,
    public readonly last_login_at: Date | null,
    public readonly created_at: Date,
    public readonly roles: string[],
    public readonly permissions: string[],
    public readonly mfaEnabled: boolean,
    public readonly mfaSecret: string | null
  ) {}

  static fromRecord(record: AuthUserRecord): AuthenticatedUser {
    const activeRoles = record.roles
      .map((userRole) => userRole.role)
      .filter((role) => role.deleted_at === null)

    const roleNames = activeRoles.map((role) => role.name)

    const permissionNames = Array.from(
      new Set(
        activeRoles.flatMap((role) =>
          role.permissions
            .map((rolePermission) => rolePermission.permission)
            .filter((permission) => permission.deleted_at === null)
            .map((permission) => permission.name)
        )
      )
    )

    return new AuthenticatedUser(
      record.id,
      record.name,
      record.email,
      record.username,
      record.phone_number,
      record.password,
      record.last_login_at,
      record.created_at,
      roleNames,
      permissionNames,
      record.mfa_enabled,
      record.mfa_secret
    )
  }

  toAuthUser(): AuthUser {
    return {
      id: this.id,
      name: this.name,
      username: this.username,
      email: this.email,
      phone_number: this.phone_number,
      roles: this.roles,
      permissions: this.permissions,
      last_login_at: this.last_login_at?.toISOString() ?? null,
      created_at: this.created_at.toISOString(),
      mfa_enabled: this.mfaEnabled
    }
  }
}
