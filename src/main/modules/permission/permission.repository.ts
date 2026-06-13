import { DatabaseEngine } from '../../core/DatabaseEngine'
import {
  PermissionEntity,
  type StorePermissionInput,
  type UpdatePermissionInput
} from './permission.entity'

const activePermissionFilter = { deleted_at: null } as const

export interface IPermissionRepository {
  findAll(): Promise<PermissionEntity[]>
  findById(id: string): Promise<PermissionEntity | null>
  findByName(name: string): Promise<PermissionEntity | null>
  findManyByIds(ids: string[]): Promise<PermissionEntity[]>
  create(input: StorePermissionInput): Promise<PermissionEntity>
  update(id: string, input: UpdatePermissionInput): Promise<PermissionEntity>
  delete(id: string): Promise<void>
}

/** Prisma-backed repository — the only layer permitted to touch the database. */
export class PrismaPermissionRepository implements IPermissionRepository {
  async findAll(): Promise<PermissionEntity[]> {
    const records = await DatabaseEngine.getInstance()
      .getClient()
      .permission.findMany({
        where: activePermissionFilter,
        orderBy: { created_at: 'desc' }
      })

    return records.map((record) => PermissionEntity.fromRecord(record))
  }

  async findById(id: string): Promise<PermissionEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .permission.findFirst({
        where: { id, ...activePermissionFilter }
      })

    return record ? PermissionEntity.fromRecord(record) : null
  }

  async findByName(name: string): Promise<PermissionEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .permission.findFirst({
        where: { name: name.toLowerCase(), ...activePermissionFilter }
      })

    return record ? PermissionEntity.fromRecord(record) : null
  }

  async findManyByIds(ids: string[]): Promise<PermissionEntity[]> {
    if (ids.length === 0) {
      return []
    }

    const records = await DatabaseEngine.getInstance()
      .getClient()
      .permission.findMany({
        where: { id: { in: ids }, ...activePermissionFilter }
      })

    return records.map((record) => PermissionEntity.fromRecord(record))
  }

  async create(input: StorePermissionInput): Promise<PermissionEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .permission.create({
        data: {
          name: input.name.toLowerCase(),
          description: input.description
        }
      })

    return PermissionEntity.fromRecord(record)
  }

  async update(id: string, input: UpdatePermissionInput): Promise<PermissionEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .permission.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.toLowerCase() } : {}),
          ...(input.description !== undefined ? { description: input.description } : {})
        }
      })

    return PermissionEntity.fromRecord(record)
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .permission.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }
}
