import { DatabaseEngine } from '../../core/DatabaseEngine'

export type SeedPermissionDefinition = {
  name: string
  description: string
}

/** Default capability definitions seeded on first boot. */
export const SEED_PERMISSIONS: SeedPermissionDefinition[] = [
  { name: 'user.index', description: 'View the user roster.' },
  { name: 'user.create', description: 'Create new user accounts.' },
  { name: 'user.update', description: 'Update existing user accounts.' },
  { name: 'user.delete', description: 'Remove user accounts.' },
  { name: 'role.index', description: 'View roles and their permissions.' },
  { name: 'role.create', description: 'Create new roles.' },
  { name: 'role.update', description: 'Update roles and permission assignments.' },
  { name: 'role.delete', description: 'Remove roles.' },
  { name: 'permission.index', description: 'View permission definitions.' },
  { name: 'permission.create', description: 'Create new permissions.' },
  { name: 'permission.update', description: 'Update permission definitions.' },
  { name: 'permission.delete', description: 'Remove permissions.' }
]

/**
 * Idempotently provisions default permissions. Returns a name → id map for
 * downstream role seeding. Safe to run on every boot.
 */
export async function seedPermissions(): Promise<Map<string, string>> {
  const client = DatabaseEngine.getInstance().getClient()
  const permissionIdsByName = new Map<string, string>()

  for (const definition of SEED_PERMISSIONS) {
    const record = await client.permission.upsert({
      where: { name: definition.name },
      update: { description: definition.description, deleted_at: null },
      create: {
        name: definition.name,
        description: definition.description
      }
    })

    permissionIdsByName.set(record.name, record.id)
  }

  console.info(`[seed] Ensured ${SEED_PERMISSIONS.length} permissions.`)
  return permissionIdsByName
}
