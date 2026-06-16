import type { PrismaClient } from '../../../../generated/prisma/client'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedPermissionDefinition = {
  name: string
  description: string
}

/**
 * Idempotently provisions default permissions from `resources/seed-data/permissions.data.json`.
 * All upserts are grouped into a single Prisma transaction for atomicity.
 *
 * @param prisma - The active Prisma client passed down from the seed orchestrator.
 * @returns       A `name → id` map consumed by the role seeder.
 */
export async function seedPermissions(prisma: PrismaClient): Promise<Map<string, string>> {
  const definitions = readSeedJson<SeedPermissionDefinition[]>(
    'seed-data/permissions.data.json'
  )

  const records = await prisma.$transaction(
    definitions.map((def) =>
      prisma.permission.upsert({
        where: { name: def.name },
        update: { description: def.description, deleted_at: null },
        create: { name: def.name, description: def.description }
      })
    )
  )

  const permissionIdsByName = new Map<string, string>(
    records.map((record) => [record.name, record.id])
  )

  console.info(`[seed] Ensured ${definitions.length} permissions.`)
  return permissionIdsByName
}
