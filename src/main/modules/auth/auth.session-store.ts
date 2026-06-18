import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { app, safeStorage } from 'electron'

/** Default session lifetime: 12 hours. */
const SESSION_TTL_MS = 12 * 60 * 60 * 1000

export type Session = {
  token: string
  userId: string
  /** Epoch milliseconds at which the session expires. */
  expiresAt: number
}

/**
 * Session registry persisted to disk and encrypted using OS secure keychain via safeStorage.
 */
export class SessionStore {
  private readonly sessions = new Map<string, Session>()
  private readonly filePath: string

  constructor(private readonly ttlMs: number = SESSION_TTL_MS) {
    this.filePath = join(app.getPath('userData'), 'sessions.enc')
    this.loadFromDisk()
  }

  create(userId: string): Session {
    const token = randomBytes(48).toString('hex')
    const session: Session = {
      token,
      userId,
      expiresAt: Date.now() + this.ttlMs
    }

    this.sessions.set(token, session)
    this.saveToDisk()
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
      this.saveToDisk()
      return null
    }

    return session
  }

  delete(token: string): void {
    if (this.sessions.delete(token)) {
      this.saveToDisk()
    }
  }

  clearForUser(userId: string): void {
    let changed = false
    for (const [token, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(token)
        changed = true
      }
    }
    if (changed) {
      this.saveToDisk()
    }
  }

  private loadFromDisk(): void {
    try {
      if (!existsSync(this.filePath)) {
        return
      }

      const encryptedBuffer = readFileSync(this.filePath)
      if (encryptedBuffer.length === 0) {
        return
      }

      if (!safeStorage.isEncryptionAvailable()) {
        console.warn('[SessionStore] Encryption not available, session file ignored.')
        return
      }

      const decryptedString = safeStorage.decryptString(encryptedBuffer)
      const data = JSON.parse(decryptedString) as Session[]

      const now = Date.now()
      for (const session of data) {
        if (session.expiresAt > now) {
          this.sessions.set(session.token, session)
        }
      }

      if (this.sessions.size < data.length) {
        this.saveToDisk()
      }
    } catch (error) {
      console.error('[SessionStore] Failed to load persisted sessions:', error)
    }
  }

  private saveToDisk(): void {
    try {
      const activeSessions = Array.from(this.sessions.values())

      if (activeSessions.length === 0) {
        try {
          if (existsSync(this.filePath)) {
            writeFileSync(this.filePath, Buffer.alloc(0))
          }
        } catch {}
        return
      }

      if (!safeStorage.isEncryptionAvailable()) {
        console.warn(
          '[SessionStore] safeStorage encryption is not available. Sessions not persisted.'
        )
        return
      }

      const jsonString = JSON.stringify(activeSessions)
      const encryptedBuffer = safeStorage.encryptString(jsonString)
      writeFileSync(this.filePath, encryptedBuffer)
    } catch (error) {
      console.error('[SessionStore] Failed to save persisted sessions:', error)
    }
  }
}
