import { seedPermissions } from '../modules/permission/permission.seeder'
import { seedRoles } from '../modules/role/role.seeder'
import { seedUsers } from '../modules/user/user.seeder'

/** Runs all database seeders in dependency order. */
export async function runSeeders(): Promise<void> {
  const permissionIdsByName = await seedPermissions()
  await seedRoles(permissionIdsByName)
  await seedUsers()
}
