import { app } from 'electron'
import { execSync } from 'child_process'
import { existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../../../generated/prisma/client'

/**
 * Singleton database engine. Owns the Prisma client lifecycle, resolves the
 * SQLite file path for dev vs packaged environments, and applies pending
 * migrations on production boot.
 */
export class DatabaseEngine {
  private static instance: DatabaseEngine | null = null

  private client: PrismaClient | null = null
  private databaseUrl = ''

  static getInstance(): DatabaseEngine {
    if (!DatabaseEngine.instance) {
      DatabaseEngine.instance = new DatabaseEngine()
    }
    return DatabaseEngine.instance
  }

  /** Bootstraps the client and applies any pending migrations. */
  async initialize(): Promise<void> {
    const dbPath = this.resolveDatabasePath()
    this.databaseUrl = `file:${dbPath}`

    this.deployMigrations()

    const adapter = new PrismaBetterSqlite3({ url: this.databaseUrl })
    this.client = new PrismaClient({ adapter })

    await this.client.$connect()
  }

  getClient(): PrismaClient {
    if (!this.client) {
      throw new Error('DatabaseEngine has not been initialized. Call initialize() first.')
    }
    return this.client
  }

  getDatabaseUrl(): string {
    return this.databaseUrl
  }

  async disconnect(): Promise<void> {
    await this.client?.$disconnect()
    this.client = null
  }

  /**
   * Dev: project-local SQLite under prisma/dev.db (matches Prisma CLI .env).
   * Packaged: user-writable app data directory to survive updates.
   */
  private resolveDatabasePath(): string {
    if (app.isPackaged) {
      const userDataDir = app.getPath('userData')
      const dbPath = join(userDataDir, 'app.db')
      this.ensureDirectory(userDataDir)
      return dbPath
    }

    const devDbPath = join(process.cwd(), 'prisma', 'dev.db')
    this.ensureDirectory(dirname(devDbPath))
    return devDbPath
  }

  private ensureDirectory(directory: string): void {
    if (!existsSync(directory)) {
      mkdirSync(directory, { recursive: true })
    }
  }

  /** Applies committed migrations without destructive resets. */
  private deployMigrations(): void {
    const migrationsRoot = app.isPackaged ? process.resourcesPath : process.cwd()

    execSync('npx prisma migrate deploy', {
      cwd: migrationsRoot,
      env: {
        ...process.env,
        DATABASE_URL: this.databaseUrl
      },
      stdio: app.isPackaged ? 'inherit' : 'pipe'
    })
  }
}
