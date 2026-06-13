import { SUPER_ADMIN_ROLE } from '@shared/auth/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'

export type SeedRoleDefinition = {
  name: string
  description: string
  /** Permission names to assign. Empty for super-admin (implicit full access). */
  permissionNames: string[]
}

/** Default roles seeded on first boot. */
export const SEED_ROLES: SeedRoleDefinition[] = [
  {
    name: SUPER_ADMIN_ROLE,
    description: 'Full system access. Implicitly grants every permission.',
    permissionNames: []
  },
  {
    name: 'admin',
    description: 'Manage users, roles, and permissions.',
    permissionNames: [
      'user.index',
      'user.create',
      'user.update',
      'user.delete',
      'role.index',
      'role.create',
      'role.update',
      'role.delete',
      'permission.index',
      'permission.create',
      'permission.update',
      'permission.delete'
    ]
  },
  {
    name: 'manager',
    description: 'View users and access settings. Cannot change RBAC.',
    permissionNames: ['user.index', 'role.index', 'permission.index']
  }
]

async function syncRolePermissions(roleId: string, permissionIds: string[]): Promise<void> {
  const client = DatabaseEngine.getInstance().getClient()

  await client.rolePermission.deleteMany({ where: { role_id: roleId } })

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

/**
 * Idempotently provisions default roles and assigns permissions. Requires
 * permissions to be seeded first. Safe to run on every boot.
 */
export async function seedRoles(permissionIdsByName: Map<string, string>): Promise<void> {
  const client = DatabaseEngine.getInstance().getClient()

  for (const definition of SEED_ROLES) {
    const role = await client.role.upsert({
      where: { name: definition.name },
      update: { description: definition.description, deleted_at: null },
      create: {
        name: definition.name,
        description: definition.description
      }
    })

    const permissionIds = definition.permissionNames
      .map((name) => permissionIdsByName.get(name))
      .filter((id): id is string => id !== undefined)

    if (permissionIds.length !== definition.permissionNames.length) {
      const missing = definition.permissionNames.filter((name) => !permissionIdsByName.has(name))
      console.warn(`[seed] Role "${definition.name}" is missing permissions: ${missing.join(', ')}`)
    }

    await syncRolePermissions(role.id, permissionIds)
  }

  console.info(`[seed] Ensured ${SEED_ROLES.length} roles.`)
}
