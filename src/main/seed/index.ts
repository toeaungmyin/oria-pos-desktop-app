import { is } from '@electron-toolkit/utils'

import { DatabaseEngine } from '../core/DatabaseEngine'
import { seedPermissions } from '../modules/permission/permission.seeder'
import { seedRoles } from '../modules/role/role.seeder'
import { seedUsers } from '../modules/user/user.seeder'
import { seedCategories } from '../modules/category/category.seeder'
import { seedProducts } from '../modules/product/product.seeder'

/**
 * Runs all database seeders in dependency order:
 *   Permissions → Roles (depends on permissions) → Users (depends on roles) → Categories → Products
 *
 * Production seed is guarded by `Settings.is_data_seeded` and runs exactly once
 * per database lifecycle.
 *
 * In development, seeding runs on every boot to keep mock user credentials
 * and assignments synced idempotently.
 *
 * On failure the error propagates so the app boot fails loudly rather than
 * silently continuing with a partially seeded database.
 */
export async function runSeeders(): Promise<void> {
  const prisma = DatabaseEngine.getInstance().getClient()

  // ── Production seed (runs once per database lifecycle) ──────────────────
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } })

  if (!settings?.is_data_seeded) {
    console.info('[seed] Seeding database for the first time...')

    const permissionIdsByName = await seedPermissions(prisma)
    await seedRoles(prisma, permissionIdsByName)
    await seedUsers(prisma)
    await seedCategories(prisma)
    await seedProducts(prisma)

    await prisma.settings.upsert({
      where: { id: 'default' },
      update: { is_data_seeded: true },
      create: { id: 'default', is_data_seeded: true }
    })

    console.info('[seed] Database seeded successfully.')
  } else {
    console.info('[seed] Database already seeded. Skipping initial seed.')

    // In development, run seeds on boot to sync mock entries automatically
    if (is.dev) {
      await seedUsers(prisma)
      await seedCategories(prisma)
      await seedProducts(prisma)
    }
  }
}
