import { randomBytes } from 'node:crypto'

/** Default session lifetime: 12 hours. */
const SESSION_TTL_MS = 12 * 60 * 60 * 1000

export type Session = {
  token: string
  userId: string
  /** Epoch milliseconds at which the session expires. */
  expiresAt: number
}

/**
 * In-memory session registry owned by the main process. Tokens never touch
 * disk, so a full application restart naturally invalidates every session.
 */
export class SessionStore {
  private readonly sessions = new Map<string, Session>()

  constructor(private readonly ttlMs: number = SESSION_TTL_MS) {}

  create(userId: string): Session {
    const token = randomBytes(48).toString('hex')
    const session: Session = {
      token,
      userId,
      expiresAt: Date.now() + this.ttlMs
    }

    this.sessions.set(token, session)
    return session
  }

  /** Returns the session if present and unexpired; prunes expired tokens. */
  get(token: string): Session | null {
    const session = this.sessions.get(token)

    if (!session) {
      return null
    }

    if (session.expiresAt <= Date.now()) {
      this.sessions.delete(token)
      return null
    }

    return session
  }

  delete(token: string): void {
    this.sessions.delete(token)
  }

  clearForUser(userId: string): void {
    for (const [token, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(token)
      }
    }
  }
}
