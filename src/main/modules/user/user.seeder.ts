import { SUPER_ADMIN_ROLE } from '@shared/auth/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { hashPassword } from '../../core/password'

export type SeedUserDefinition = {
  name: string
  username: string
  password: string
  email?: string | null
  phone_number?: string | null
  roleNames: string[]
}

/**
 * Default super-admin credentials. Override via environment variables before
 * first boot in production. The password is hashed before storage.
 */
const SUPER_ADMIN_USERNAME =
  process.env.SEED_SUPER_ADMIN_USERNAME?.trim().toLowerCase() || 'superadmin'
const SUPER_ADMIN_PASSWORD = process.env.SEED_SUPER_ADMIN_PASSWORD || 'ChangeMe123!'
const SUPER_ADMIN_NAME = process.env.SEED_SUPER_ADMIN_NAME?.trim() || 'Super Admin'

/** Default users seeded on first boot. */
export const SEED_USERS: SeedUserDefinition[] = [
  {
    name: SUPER_ADMIN_NAME,
    username: SUPER_ADMIN_USERNAME,
    password: SUPER_ADMIN_PASSWORD,
    roleNames: [SUPER_ADMIN_ROLE]
  }
]

async function assignRoles(userId: string, roleNames: string[]): Promise<void> {
  const client = DatabaseEngine.getInstance().getClient()

  const roles = await client.role.findMany({
    where: { name: { in: roleNames }, deleted_at: null }
  })

  const foundNames = new Set(roles.map((role) => role.name))
  const missing = roleNames.filter((name) => !foundNames.has(name))

  if (missing.length > 0) {
    console.warn(`[seed] User roles not found: ${missing.join(', ')}`)
  }

  for (const role of roles) {
    await client.userRole.upsert({
      where: { user_id_role_id: { user_id: userId, role_id: role.id } },
      update: { deleted_at: null },
      create: { user_id: userId, role_id: role.id }
    })
  }
}

/**
 * Idempotently provisions default users and assigns roles. Requires roles to be
 * seeded first. Safe to run on every boot — existing users are not recreated.
 */
export async function seedUsers(): Promise<void> {
  const client = DatabaseEngine.getInstance().getClient()
  let createdCount = 0

  for (const definition of SEED_USERS) {
    const username = definition.username.trim().toLowerCase()

    const existing = await client.user.findFirst({
      where: { username }
    })

    if (existing) {
      await assignRoles(existing.id, definition.roleNames)
      continue
    }

    const user = await client.user.create({
      data: {
        name: definition.name.trim(),
        username,
        email: definition.email ?? null,
        phone_number: definition.phone_number ?? null,
        password: await hashPassword(definition.password)
      }
    })

    await assignRoles(user.id, definition.roleNames)
    createdCount += 1

    console.info(
      `[seed] Created user "${username}". ` + 'Change the default password after first login.'
    )
  }

  if (createdCount === 0) {
    console.info('[seed] Default users already exist.')
  }
}
