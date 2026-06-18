import { is } from '@electron-toolkit/utils'
import type { PrismaClient } from '../../../../generated/prisma/client'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedRoleDefinition = {
  name: string
  description: string
  /** Permission names to assign. Empty for super-admin (implicit full access). */
  permissionNames: string[]
}

/**
 * Replaces a role's permission assignments atomically. Wipes existing links
 * then recreates them so the final state always matches the seed definition.
 */
async function syncRolePermissions(
  prisma: PrismaClient,
  roleId: string,
  permissionIds: string[]
): Promise<void> {
  await prisma.rolePermission.deleteMany({ where: { role_id: roleId } })

  if (permissionIds.length === 0) {
    return
  }

  await prisma.rolePermission.createMany({
    data: permissionIds.map((permissionId) => ({
      role_id: roleId,
      permission_id: permissionId
    }))
  })
}

/**
 * Idempotently provisions default and dev roles.
 * Reads both production and dev seed files, and applies dev seeds conditionally.
 *
 * @param prisma             - The active Prisma client passed down from the seed orchestrator.
 * @param permissionIdsByName - `name → id` map produced by `seedPermissions`.
 */
export async function seedRoles(
  prisma: PrismaClient,
  permissionIdsByName: Map<string, string>
): Promise<void> {
  const prodDefinitions = readSeedJson<SeedRoleDefinition[]>('seeds/roles.seed.json')
  const devDefinitions = readSeedJson<SeedRoleDefinition[]>('seeds/roles.seed.dev.json')

  const definitions = [...prodDefinitions]
  if (is.dev) {
    definitions.push(...devDefinitions)
  }

  // Upsert all roles in one transaction.
  const roles = await prisma.$transaction(
    definitions.map((def) =>
      prisma.role.upsert({
        where: { name: def.name },
        update: { description: def.description, deleted_at: null },
        create: { name: def.name, description: def.description }
      })
    )
  )

  // Sync permission assignments sequentially (deleteMany + createMany per role).
  for (let i = 0; i < definitions.length; i++) {
    const definition = definitions[i]
    const role = roles[i]

    const permissionIds = definition.permissionNames
      .map((name) => permissionIdsByName.get(name))
      .filter((id): id is string => id !== undefined)

    const missing = definition.permissionNames.filter((name) => !permissionIdsByName.has(name))
    if (missing.length > 0) {
      console.warn(`[seed] Role "${definition.name}" is missing permissions: ${missing.join(', ')}`)
    }

    await syncRolePermissions(prisma, role.id, permissionIds)
  }

  console.info(`[seed] Ensured ${definitions.length} roles (dev: ${is.dev}).`)
}
