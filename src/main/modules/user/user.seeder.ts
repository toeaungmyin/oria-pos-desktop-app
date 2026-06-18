import { is } from '@electron-toolkit/utils'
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
 * Idempotently provisions seed users:
 * - Always provisions the Super Admin (configured via environment variable SUPERADMIN_PASSWORD).
 * - Reads both users.seed.json and users.seed.dev.json, and conditionally seeds dev users.
 */
export async function seedUsers(prisma: PrismaClient): Promise<void> {
  // 1. Always seed the Super Admin user
  const superAdminPassword = process.env.SUPERADMIN_PASSWORD || 'ChangeMe123!'
  const superAdminDef: SeedUserDefinition = {
    name: 'Super Admin',
    username: 'superadmin',
    password: superAdminPassword,
    email: null,
    phone_number: null,
    roleNames: ['super-admin']
  }

  const superAdminCreated = await provisionUsers(prisma, [superAdminDef], 'production')
  if (superAdminCreated > 0) {
    console.info('[seed] Super Admin user created successfully.')
  } else {
    console.info('[seed] Super Admin user already exists — roles re-synced.')
  }

  // 2. Read both seed files
  const prodDefinitions = readSeedJson<SeedUserDefinition[]>('seeds/users.seed.json')
  const devDefinitions = readSeedJson<SeedUserDefinition[]>('seeds/users.seed.dev.json')

  const definitions = [...prodDefinitions]
  if (is.dev) {
    definitions.push(...devDefinitions)
  }

  if (definitions.length > 0) {
    const created = await provisionUsers(prisma, definitions, 'user-seeds')
    if (created > 0) {
      console.info(`[seed] Created ${created} user(s) from user seed lists.`)
    } else {
      console.info('[seed] User seed lists processed — roles re-synced.')
    }
  }
}
