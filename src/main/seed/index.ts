import { is } from '@electron-toolkit/utils'

import { DatabaseEngine } from '../core/DatabaseEngine'
import { seedPermissions } from '../modules/permission/permission.seeder'
import { seedRoles } from '../modules/role/role.seeder'
import { seedFakeUsers, seedUsers } from '../modules/user/user.seeder'

/**
 * Runs all database seeders in dependency order:
 *   Permissions → Roles (depends on permissions) → Users (depends on roles)
 *
 * Production seed is guarded by `Settings.isDataSeeded` and runs exactly once
 * per database lifecycle.
 *
 * In development, `seedFakeUsers` runs on every boot without a gate — it is
 * naturally idempotent because existing usernames are skipped. This means new
 * mock users added to `users.data.json` appear automatically on the next restart
 * without any manual flag reset.
 *
 * On failure the error propagates so the app boot fails loudly rather than
 * silently continuing with a partially seeded database.
 */
export async function runSeeders(): Promise<void> {
  const prisma = DatabaseEngine.getInstance().getClient()

  // ── Production seed (runs once per database lifecycle) ──────────────────
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } })

  if (!settings?.isDataSeeded) {
    console.info('[seed] Seeding database for the first time...')

    const permissionIdsByName = await seedPermissions(prisma)
    await seedRoles(prisma, permissionIdsByName)
    await seedUsers(prisma)

    await prisma.settings.upsert({
      where: { id: 'default' },
      update: { isDataSeeded: true },
      create: { id: 'default', isDataSeeded: true }
    })

    console.info('[seed] Database seeded successfully.')
  } else {
    console.info('[seed] Database already seeded. Skipping.')
  }

  // ── Development fake-user seed (every boot, dev only) ───────────────────
  if (!is.dev) {
    return
  }

  await seedFakeUsers(prisma)
}
