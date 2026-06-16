import type { UserDTO } from '@shared/user/types'

type UserRecord = {
  id: string
  name: string
  email: string | null
  username: string
  phone_number: string | null
  password: string
  last_login_at: Date | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  roles?: {
    role: {
      name: string
    }
  }[]
}

/** Domain user model detached from Prisma ORM structures. */
export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string | null,
    public readonly username: string,
    public readonly phone_number: string | null,
    public readonly password: string,
    public readonly deleted_at: Date | null,
    public readonly last_login_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly roles: string[] = []
  ) {}

  static fromRecord(record: UserRecord): UserEntity {
    const roleNames = record.roles?.map((ur) => ur.role.name) ?? []
    return new UserEntity(
      record.id,
      record.name,
      record.email,
      record.username,
      record.phone_number,
      record.password,
      record.deleted_at,
      record.last_login_at,
      record.created_at,
      record.updated_at,
      roleNames
    )
  }

  toDTO(): UserDTO {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      username: this.username,
      phone_number: this.phone_number,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null,
      last_login_at: this.last_login_at?.toISOString() ?? null,
      roles: this.roles
    }
  }
}

export type StoreUserInput = {
  name: string
  email: string | null
  username: string
  phone_number: string | null
  password: string
}

export type UpdateUserInput = {
  name?: string
  email?: string | null
  username?: string
  phone_number?: string | null
  password?: string
}
