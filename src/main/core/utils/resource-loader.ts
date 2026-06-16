import { app } from 'electron'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

/**
 * Resolves the absolute path to the `resources/` directory.
 *
 * - **Development**: `<appRoot>/resources/` (project root, tracked by git).
 * - **Packaged**:    `process.resourcesPath` (unpacked via `asarUnpack` in
 *                    electron-builder.yml, so the files are always readable
 *                    by the Node `fs` API at runtime).
 */
function resolveResourcesDir(): string {
  return app.isPackaged ? process.resourcesPath : join(app.getAppPath(), 'resources')
}

/**
 * Reads a JSON file from the `resources/` directory and deserialises it as `T`.
 *
 * @param filename - Relative path inside `resources/`, e.g. `seed-data/permissions.data.json`.
 * @returns         Parsed JSON cast to `T`.
 * @throws          Descriptive `Error` when the file is missing or unparseable.
 *
 * @example
 * const permissions = readSeedJson<SeedPermissionDefinition[]>('seed-data/permissions.data.json')
 */
export function readSeedJson<T>(filename: string): T {
  const fullPath = join(resolveResourcesDir(), filename)

  if (!existsSync(fullPath)) {
    throw new Error(
      `[resource-loader] Seed file not found: "${fullPath}". ` +
        'Ensure the file exists under the resources/ directory.'
    )
  }

  try {
    const raw = readFileSync(fullPath, 'utf-8')
    return JSON.parse(raw) as T
  } catch (err) {
    throw new Error(
      `[resource-loader] Failed to parse JSON from "${fullPath}": ${(err as Error).message}`
    )
  }
}
