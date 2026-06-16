import type { PrismaClient } from '../../../../generated/prisma/client'
import { hashPassword } from '../../core/password'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedUserDefinition = {
  name: string
  username: string
  /** Plaintext password — hashed at runtime, never stored as-is. */
  password: string
  email?: string | null
  phone_number?: string | null
  roleNames: string[]
}

/**
 * The first entry in `users.data.json` is always the super-admin.
 * Fake / dev users start from index 1.
 */
const FAKE_USERS_START_INDEX = 1

/**
 * Looks up roles by name and creates/restores `UserRole` join records for
 * the given user. Missing role names are warned but do not abort the seeder.
 */
async function assignRoles(
  prisma: PrismaClient,
  userId: string,
  roleNames: string[]
): Promise<void> {
  const roles = await prisma.role.findMany({
    where: { name: { in: roleNames }, deleted_at: null }
  })

  const foundNames = new Set(roles.map((role) => role.name))
  const missing = roleNames.filter((name) => !foundNames.has(name))

  if (missing.length > 0) {
    console.warn(`[seed] User roles not found: ${missing.join(', ')}`)
  }

  await prisma.$transaction(
    roles.map((role) =>
      prisma.userRole.upsert({
        where: { user_id_role_id: { user_id: userId, role_id: role.id } },
        update: { deleted_at: null },
        create: { user_id: userId, role_id: role.id }
      })
    )
  )
}

/**
 * Provisions a list of user definitions idempotently.
 * - Existing users (matched by username) are skipped; their roles are re-synced.
 * - New users are created with hashed passwords.
 *
 * @param prisma      - Active Prisma client.
 * @param definitions - Array of user definitions to provision.
 * @param label       - Label used in console output (e.g. "production" or "dev").
 * @returns           Number of newly created users.
 */
async function provisionUsers(
  prisma: PrismaClient,
  definitions: SeedUserDefinition[],
  label: string
): Promise<number> {
  let createdCount = 0

  for (const definition of definitions) {
    const username = definition.username.trim().toLowerCase()

    const existing = await prisma.user.findFirst({ where: { username } })

    if (existing) {
      await assignRoles(prisma, existing.id, definition.roleNames)
      continue
    }

    const user = await prisma.user.create({
      data: {
        name: definition.name.trim(),
        username,
        email: definition.email ?? null,
        phone_number: definition.phone_number ?? null,
        password: await hashPassword(definition.password)
      }
    })

    await assignRoles(prisma, user.id, definition.roleNames)
    createdCount += 1

    console.info(`[seed:${label}] Created user "${username}".`)
  }

  return createdCount
}

/**
 * Idempotently provisions the production seed users (index 0 = super-admin)
 * from `resources/seed-data/users.data.json`. Safe to run on first boot only
 * — guarded by `Settings.isDataSeeded` in the orchestrator.
 *
 * @param prisma - The active Prisma client passed down from the seed orchestrator.
 */
export async function seedUsers(prisma: PrismaClient): Promise<void> {
  const allDefinitions = readSeedJson<SeedUserDefinition[]>('seed-data/users.data.json')

  // Production seed: only the super-admin (index 0).
  const productionDefinitions = allDefinitions.slice(0, FAKE_USERS_START_INDEX)

  const created = await provisionUsers(prisma, productionDefinitions, 'users')

  if (created === 0) {
    console.info('[seed] Default users already exist — roles re-synced.')
  } else {
    console.info('[seed] Default users seeded. Change the default password after first login.')
  }
}

/**
 * Idempotently provisions **development-only** fake users (indices 1–N) from
 * `resources/seed-data/users.data.json`. Guarded by `Settings.isFakeDataSeeded`
 * so it only runs once per database lifecycle in dev, and is entirely skipped
 * in production.
 *
 * Never call this function in a production environment.
 *
 * @param prisma - The active Prisma client passed down from the seed orchestrator.
 */
export async function seedFakeUsers(prisma: PrismaClient): Promise<void> {
  const allDefinitions = readSeedJson<SeedUserDefinition[]>('seed-data/users.data.json')

  // Dev-only fake users start after the production super-admin entry.
  const fakeDefinitions = allDefinitions.slice(FAKE_USERS_START_INDEX)

  if (fakeDefinitions.length === 0) {
    console.info('[seed:dev] No fake users defined in users.data.json.')
    return
  }

  const created = await provisionUsers(prisma, fakeDefinitions, 'dev')

  if (created === 0) {
    console.info('[seed:dev] Fake users already exist — roles re-synced.')
  } else {
    console.info(`[seed:dev] Created ${created} fake user(s).`)
  }
}
