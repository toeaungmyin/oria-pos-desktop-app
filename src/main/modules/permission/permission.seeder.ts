import { is } from '@electron-toolkit/utils'
import type { PrismaClient } from '../../../../generated/prisma/client'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedPermissionDefinition = {
  name: string
  description: string
}

/**
 * Idempotently provisions default and dev permissions.
 * Reads both production and dev seed files, and applies dev seeds conditionally.
 *
 * @param prisma - The active Prisma client passed down from the seed orchestrator.
 * @returns       A `name → id` map consumed by the role seeder.
 */
export async function seedPermissions(prisma: PrismaClient): Promise<Map<string, string>> {
  const prodDefinitions = readSeedJson<SeedPermissionDefinition[]>('seeds/permissions.seed.json')
  const devDefinitions = readSeedJson<SeedPermissionDefinition[]>('seeds/permissions.seed.dev.json')

  const definitions = [...prodDefinitions]
  if (is.dev) {
    definitions.push(...devDefinitions)
  }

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

  console.info(`[seed] Ensured ${definitions.length} permissions (dev: ${is.dev}).`)
  return permissionIdsByName
}
