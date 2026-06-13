import type { z } from 'zod'

import { loginSchema } from '@shared/auth/schemas'
import type { AuthSession, LoginPayload } from '@shared/auth/types'
import { verifyPassword } from '../../core/password'
import type { AuthenticatedUser } from './auth.entity'
import type { IAuthRepository } from './auth.repository'
import type { Session, SessionStore } from './auth.session-store'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

/** Thrown for any failed login. Message is intentionally generic to avoid leaking which field was wrong. */
export class InvalidCredentialsError extends Error {
  constructor() {
    super('The username or password you entered is incorrect.')
    this.name = 'InvalidCredentialsError'
  }
}

/** Application logic for login, logout, and session rehydration. */
export class AuthService {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly sessionStore: SessionStore
  ) {}

  async login(payload: LoginPayload): Promise<AuthSession> {
    const input = this.parse(loginSchema, payload)

    const user = await this.authRepository.findActiveByIdentifier(input.identifier)

    // Soft-deleted users are excluded at the repository layer, so a missing
    // record here also covers the "deleted user cannot log in" requirement.
    if (!user) {
      throw new InvalidCredentialsError()
    }

    const passwordValid = await verifyPassword(input.password, user.passwordHash)
    if (!passwordValid) {
      throw new InvalidCredentialsError()
    }

    await this.authRepository.touchLastLogin(user.id)

    const refreshed = (await this.authRepository.findActiveById(user.id)) ?? user
    const session = this.sessionStore.create(refreshed.id)

    return this.toAuthSession(session, refreshed)
  }

  logout(token: string): void {
    this.sessionStore.delete(token)
  }

  /** Returns the active session for a token, or null when missing/expired. */
  async me(token: string): Promise<AuthSession | null> {
    const session = this.sessionStore.get(token)

    if (!session) {
      return null
    }

    const user = await this.authRepository.findActiveById(session.userId)

    // User was deleted (or deactivated) after the session was issued.
    if (!user) {
      this.sessionStore.delete(token)
      return null
    }

    return this.toAuthSession(session, user)
  }

  private toAuthSession(session: Session, user: AuthenticatedUser): AuthSession {
    return {
      token: session.token,
      expires_at: new Date(session.expiresAt).toISOString(),
      user: user.toAuthUser()
    }
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ValidationError(message)
    }

    return result.data
  }
}
