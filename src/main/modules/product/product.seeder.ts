import { is } from '@electron-toolkit/utils'
import type { PrismaClient } from '../../../../generated/prisma/client'
import { readSeedJson } from '../../core/utils/resource-loader'

export type SeedVariantDefinition = {
  sku: string
  selling_price: number
  cost_price: number
}

export type SeedProductDefinition = {
  name: string
  description?: string | null
  status?: string
  tax_rate?: number
  unit_of_measure: string
  categoryName: string
  variants: SeedVariantDefinition[]
}

async function provisionProducts(
  prisma: PrismaClient,
  definitions: SeedProductDefinition[],
  label: string
): Promise<void> {
  let productCreatedCount = 0
  let variantCreatedCount = 0

  for (const prodDef of definitions) {
    const catName = prodDef.categoryName.trim()

    // 1. Resolve category
    let category = await prisma.category.findUnique({
      where: { name: catName }
    })

    if (!category) {
      console.warn(`[seed] Category "${catName}" not found for product "${prodDef.name}". Creating on the fly.`)
      category = await prisma.category.create({
        data: { name: catName }
      })
    }

    // 2. Find or create the product
    let product = await prisma.product.findFirst({
      where: { name: prodDef.name.trim(), category_id: category.id }
    })

    if (!product) {
      product = await prisma.product.create({
        data: {
          name: prodDef.name.trim(),
          description: prodDef.description ?? null,
          status: prodDef.status ?? 'ACTIVE',
          tax_rate: prodDef.tax_rate ?? 5.0,
          unit_of_measure: prodDef.unit_of_measure,
          category_id: category.id
        }
      })
      productCreatedCount++
    } else {
      product = await prisma.product.update({
        where: { id: product.id },
        data: {
          description: prodDef.description ?? null,
          status: prodDef.status ?? 'ACTIVE',
          tax_rate: prodDef.tax_rate ?? 5.0,
          unit_of_measure: prodDef.unit_of_measure
        }
      })
    }

    // 3. Ensure product variants are provisioned
    for (const varDef of prodDef.variants) {
      const sku = varDef.sku.trim()
      const existingVariant = await prisma.productVariant.findFirst({
        where: { sku }
      })

      if (existingVariant) {
        await prisma.productVariant.update({
          where: { id: existingVariant.id },
          data: {
            selling_price: varDef.selling_price,
            cost_price: varDef.cost_price,
            product_id: product.id
          }
        })
      } else {
        await prisma.productVariant.create({
          data: {
            sku,
            selling_price: varDef.selling_price,
            cost_price: varDef.cost_price,
            product_id: product.id
          }
        })
        variantCreatedCount++
      }
    }
  }

  console.info(
    `[seed:${label}] Seeded products (created: ${productCreatedCount}), variants (created: ${variantCreatedCount}).`
  )
}

/**
 * Idempotently provisions products and variants.
 * Reads both production and dev product seed files, and applies dev seeds conditionally.
 */
export async function seedProducts(prisma: PrismaClient): Promise<void> {
  const prodDefinitions = readSeedJson<SeedProductDefinition[]>('seeds/products.seed.json')
  const devDefinitions = readSeedJson<SeedProductDefinition[]>('seeds/products.seed.dev.json')

  const definitions = [...prodDefinitions]
  if (is.dev) {
    definitions.push(...devDefinitions)
  }

  if (definitions.length > 0) {
    await provisionProducts(prisma, definitions, 'products')
  } else {
    console.info('[seed] No products defined in products seeds.')
  }
}
