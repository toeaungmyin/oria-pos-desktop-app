import { is } from '@electron-toolkit/utils'
import type { PrismaClient } from '../../../../generated/prisma/client'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedCategoryDefinition = {
  name: string
  parentName?: string | null
}

async function provisionCategories(
  prisma: PrismaClient,
  definitions: SeedCategoryDefinition[],
  label: string
): Promise<number> {
  let createdCount = 0

  for (const definition of definitions) {
    const name = definition.name.trim()

    const existing = await prisma.category.findUnique({ where: { name } })

    if (existing) {
      if (existing.deleted_at !== null) {
        await prisma.category.update({
          where: { id: existing.id },
          data: { deleted_at: null }
        })
      }
      continue
    }

    // Resolve parent_id if parentName is specified
    let parentId: string | null = null
    if (definition.parentName) {
      const parent = await prisma.category.findUnique({
        where: { name: definition.parentName.trim() }
      })
      if (parent) {
        parentId = parent.id
      }
    }

    await prisma.category.create({
      data: {
        name,
        parent_id: parentId
      }
    })
    createdCount += 1

    console.info(`[seed:${label}] Created category "${name}".`)
  }

  return createdCount
}

/**
 * Idempotently provisions categories.
 * Reads both production and dev category seed files, and applies dev seeds conditionally.
 */
export async function seedCategories(prisma: PrismaClient): Promise<void> {
  const prodDefinitions = readSeedJson<SeedCategoryDefinition[]>('seeds/categories.seed.json')
  const devDefinitions = readSeedJson<SeedCategoryDefinition[]>('seeds/categories.seed.dev.json')

  const definitions = [...prodDefinitions]
  if (is.dev) {
    definitions.push(...devDefinitions)
  }

  if (definitions.length > 0) {
    const created = await provisionCategories(prisma, definitions, 'categories')
    if (created > 0) {
      console.info(`[seed] Created ${created} category/categories from seeds.`)
    } else {
      console.info('[seed] Categories seed lists processed.')
    }
  }
}
