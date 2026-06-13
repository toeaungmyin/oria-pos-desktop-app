import { DatabaseEngine } from '../../core/DatabaseEngine'
import { UserEntity, type StoreUserInput, type UpdateUserInput } from './user.entity'

const activeUserFilter = { deleted_at: null } as const

export interface IUserRepository {
  findAll(): Promise<UserEntity[]>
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
  async findAll(): Promise<UserEntity[]> {
    const records = await DatabaseEngine.getInstance()
      .getClient()
      .user.findMany({
        where: activeUserFilter,
        orderBy: { created_at: 'desc' }
      })

    return records.map((record) => UserEntity.fromRecord(record))
  }

  async findById(id: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({ where: { id, ...activeUserFilter } })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { email: email.toLowerCase(), ...activeUserFilter }
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { username: username.toLowerCase(), ...activeUserFilter }
      })

    return record ? UserEntity.fromRecord(record) : null
  }

  async findByPhoneNumber(phoneNumber: string): Promise<UserEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { phone_number: phoneNumber, ...activeUserFilter }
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
        }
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
        }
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
