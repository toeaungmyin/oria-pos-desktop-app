import { DatabaseEngine } from '../../core/DatabaseEngine'
import { AuthenticatedUser } from './auth.entity'

const authUserInclude = {
  roles: {
    where: { deleted_at: null },
    include: {
      role: {
        include: {
          permissions: {
            where: { deleted_at: null },
            include: { permission: true }
          }
        }
      }
    }
  }
} as const

/** Persistence contract for authentication flows. */
export interface IAuthRepository {
  /** Finds an active (non soft-deleted) user by username or phone number. */
  findActiveByIdentifier(identifier: string): Promise<AuthenticatedUser | null>
  findActiveById(id: string): Promise<AuthenticatedUser | null>
  touchLastLogin(id: string): Promise<void>
}

/** Prisma-backed auth repository — the only layer permitted to touch the database. */
export class PrismaAuthRepository implements IAuthRepository {
  async findActiveByIdentifier(identifier: string): Promise<AuthenticatedUser | null> {
    const normalized = identifier.trim()

    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: {
          deleted_at: null,
          OR: [{ username: normalized.toLowerCase() }, { phone_number: normalized }]
        },
        include: authUserInclude
      })

    return record ? AuthenticatedUser.fromRecord(record) : null
  }

  async findActiveById(id: string): Promise<AuthenticatedUser | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .user.findFirst({
        where: { id, deleted_at: null },
        include: authUserInclude
      })

    return record ? AuthenticatedUser.fromRecord(record) : null
  }

  async touchLastLogin(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .user.update({
        where: { id },
        data: { last_login_at: new Date() }
      })
  }
}
