import { DatabaseEngine } from '../../core/DatabaseEngine'
import { RoleEntity, type StoreRoleInput, type UpdateRoleInput } from './role.entity'

const activeRoleFilter = { deleted_at: null } as const

const roleWithPermissionsInclude = {
  permissions: {
    where: { deleted_at: null },
    include: {
      permission: true
    }
  }
} as const

export interface IRoleRepository {
  findAll(): Promise<RoleEntity[]>
  findById(id: string): Promise<RoleEntity | null>
  findByName(name: string): Promise<RoleEntity | null>
  create(input: StoreRoleInput): Promise<RoleEntity>
  update(id: string, input: UpdateRoleInput): Promise<RoleEntity>
  delete(id: string): Promise<void>
  replacePermissions(roleId: string, permissionIds: string[]): Promise<void>
}

/** Prisma-backed repository — the only layer permitted to touch the database. */
export class PrismaRoleRepository implements IRoleRepository {
  async findAll(): Promise<RoleEntity[]> {
    const records = await DatabaseEngine.getInstance()
      .getClient()
      .role.findMany({
        where: activeRoleFilter,
        include: roleWithPermissionsInclude,
        orderBy: { created_at: 'desc' }
      })

    return records.map((record) => RoleEntity.fromRecord(record))
  }

  async findById(id: string): Promise<RoleEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .role.findFirst({
        where: { id, ...activeRoleFilter },
        include: roleWithPermissionsInclude
      })

    return record ? RoleEntity.fromRecord(record) : null
  }

  async findByName(name: string): Promise<RoleEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .role.findFirst({
        where: { name: name.toLowerCase(), ...activeRoleFilter },
        include: roleWithPermissionsInclude
      })

    return record ? RoleEntity.fromRecord(record) : null
  }

  async create(input: StoreRoleInput): Promise<RoleEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    const record = await client.role.create({
      data: {
        name: input.name.toLowerCase(),
        description: input.description
      }
    })

    if (input.permission_ids.length > 0) {
      await client.rolePermission.createMany({
        data: input.permission_ids.map((permissionId) => ({
          role_id: record.id,
          permission_id: permissionId
        }))
      })
    }

    const created = await this.findById(record.id)
    if (!created) {
      throw new Error('Failed to load role after creation.')
    }

    return created
  }

  async update(id: string, input: UpdateRoleInput): Promise<RoleEntity> {
    await DatabaseEngine.getInstance()
      .getClient()
      .role.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.toLowerCase() } : {}),
          ...(input.description !== undefined ? { description: input.description } : {})
        }
      })

    if (input.permission_ids !== undefined) {
      await this.replacePermissions(id, input.permission_ids)
    }

    const updated = await this.findById(id)
    if (!updated) {
      throw new Error('Failed to load role after update.')
    }

    return updated
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .role.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }

  async replacePermissions(roleId: string, permissionIds: string[]): Promise<void> {
    const client = DatabaseEngine.getInstance().getClient()

    await client.rolePermission.deleteMany({
      where: { role_id: roleId }
    })

    if (permissionIds.length === 0) {
      return
    }

    await client.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({
        role_id: roleId,
        permission_id: permissionId
      }))
    })
  }
}
