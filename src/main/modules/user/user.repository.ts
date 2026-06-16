import type { UserIndexPayload } from '@shared/user/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { UserEntity, type StoreUserInput, type UpdateUserInput } from './user.entity'

const activeUserFilter = { deleted_at: null } as const

const userInclude = {
  roles: {
    where: { deleted_at: null },
    include: {
      role: true
    }
  }
} as const

export interface IUserRepository {
  findAll(options?: UserIndexPayload): Promise<{ records: UserEntity[]; total: number }>
  findById(id: string): Promise<UserEntity | null>
  findByEmail(email: string): Promise<UserEntity | null>
  findByUsername(username: string): Promise<UserEntity | null>
  findByPhoneNumber(phoneNumber: string): Promise<UserEntity | null>
  create(input: StoreUserInput): Promise<UserEntity>
  update(id: string, input: UpdateUserInput): Promise<UserEntity>
  delete(id: string): Promise<void>
}

/** Prisma-backed repository — the only layer permitted to touch the database. */
export class PrismaUserRepository implements IUserRepository {
  async findAll(options?: UserIndexPayload): Promise<{ records: UserEntity[]; total: number }> {
    const search = options?.search
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'created_at'
    const sortOrder = options?.sortOrder ?? 'desc'

    const where = {
      ...activeUserFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { email: { contains: search } },
              { username: { contains: search } }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.user.count({ where })

    let orderBy: any = { created_at: 'desc' }
    if (sortBy === 'name' || sortBy === 'member') {
      orderBy = { name: sortOrder }
    } else if (sortBy === 'email' || sortBy === 'contact') {
      orderBy = { email: sortOrder }
    } else if (sortBy === 'username') {
      orderBy = { username: sortOrder }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    } else if (sortBy === 'last_login_at') {
      orderBy = { last_login_at: sortOrder }
    }

    const records = await client.user.findMany({
      where,
      include: userInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((record) => UserEntity.fromRecord(record)),
      total
    }
  }

  async findById(id: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { id, ...activeUserFilter },
        include: userInclude
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { email: email.toLowerCase(), ...activeUserFilter },
        include: userInclude
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { username: username.toLowerCase(), ...activeUserFilter },
        include: userInclude
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByPhoneNumber(phoneNumber: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { phone_number: phoneNumber, ...activeUserFilter },
        include: userInclude
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async create(input: StoreUserInput): Promise<UserEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.create({
        data: {
          name: input.name.trim(),
          email: input.email?.toLowerCase() ?? null,
          username: input.username.toLowerCase(),
          phone_number: input.phone_number?.trim() || null,
          password: input.password
        },
        include: userInclude
      })

    return UserEntity.fromRecord(record)
  }

  async update(id: string, input: UpdateUserInput): Promise<UserEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.email !== undefined ? { email: input.email?.toLowerCase() ?? null } : {}),
          ...(input.username !== undefined ? { username: input.username.toLowerCase() } : {}),
          ...(input.phone_number !== undefined
            ? { phone_number: input.phone_number?.trim() || null }
            : {}),
          ...(input.password !== undefined ? { password: input.password } : {})
        },
        include: userInclude
      })

    return UserEntity.fromRecord(record)
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .user.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }
}
