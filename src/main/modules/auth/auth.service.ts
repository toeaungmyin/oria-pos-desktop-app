import type { z } from 'zod'

import { loginSchema } from '@shared/auth/schemas'
import type {
  AuthSession,
  LoginPayload,
  LoginResultData,
  GenerateMfaSecretResponseData
} from '@shared/auth/types'
import { verifyPassword, hashPassword } from '../../core/password'
import type { AuthenticatedUser } from './auth.entity'
import type { IAuthRepository } from './auth.repository'
import type { Session, SessionStore } from './auth.session-store'
import { generateBase32Secret, verifyTOTP } from '../../core/utils/totp'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

/** Thrown for any failed login. Message is intentionally generic to avoid leaking which field was wrong. */
export class InvalidCredentialsError extends Error {
  constructor(message = 'The username or password you entered is incorrect.') {
    super(message)
    this.name = 'InvalidCredentialsError'
  }
}

export class MfaVerificationError extends Error {
  constructor(message = 'The verification code you entered is invalid.') {
    super(message)
    this.name = 'MfaVerificationError'
  }
}

/** Application logic for login, logout, and session rehydration. */
export class AuthService {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly sessionStore: SessionStore
  ) {}

  async login(payload: LoginPayload): Promise<LoginResultData> {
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

    const refreshed = (await this.authRepository.findActiveById(user.id)) ?? user

    if (refreshed.mfaEnabled) {
      return {
        mfa_required: true,
        userId: refreshed.id
      }
    }

    await this.authRepository.touchLastLogin(user.id)
    const session = this.sessionStore.create(refreshed.id)

    return {
      mfa_required: false,
      session: this.toAuthSession(session, refreshed)
    }
  }

  async verifyMfaLogin(userId: string, code: string): Promise<AuthSession> {
    const user = await this.authRepository.findActiveById(userId)
    if (!user || !user.mfaEnabled || !user.mfaSecret) {
      throw new InvalidCredentialsError('Authentication failed.')
    }

    const isValid = verifyTOTP(code, user.mfaSecret)
    if (!isValid) {
      throw new MfaVerificationError()
    }

    await this.authRepository.touchLastLogin(user.id)
    const session = this.sessionStore.create(user.id)

    return this.toAuthSession(session, user)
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

  async changePassword(
    userId: string,
    payload: { currentPassword?: string; newPassword: string }
  ): Promise<void> {
    const user = await this.authRepository.findActiveById(userId)
    if (!user) {
      throw new ValidationError('User not found.')
    }

    if (payload.currentPassword) {
      const isCurrentValid = await verifyPassword(payload.currentPassword, user.passwordHash)
      if (!isCurrentValid) {
        throw new ValidationError('The current password you entered is incorrect.')
      }
    }

    const newHash = await hashPassword(payload.newPassword)
    await this.authRepository.updatePassword(userId, newHash)
  }

  async generateMfaSecret(userId: string): Promise<GenerateMfaSecretResponseData> {
    const user = await this.authRepository.findActiveById(userId)
    if (!user) {
      throw new ValidationError('User not found.')
    }

    const secret = generateBase32Secret()
    // Standard TOTP URI format for authenticator apps
    const label = encodeURIComponent(`Northwind POS:${user.username}`)
    const qrCodeUrl = `otpauth://totp/${label}?secret=${secret}&issuer=Northwind%20POS`

    return { secret, qrCodeUrl }
  }

  async enableMfa(userId: string, secret: string, code: string): Promise<void> {
    const user = await this.authRepository.findActiveById(userId)
    if (!user) {
      throw new ValidationError('User not found.')
    }

    const isValid = verifyTOTP(code, secret)
    if (!isValid) {
      throw new ValidationError('The verification code you entered is invalid.')
    }

    await this.authRepository.updateMfa(userId, secret, true)
  }

  async disableMfa(userId: string, payload: { password?: string }): Promise<void> {
    const user = await this.authRepository.findActiveById(userId)
    if (!user) {
      throw new ValidationError('User not found.')
    }

    if (payload.password) {
      const isPasswordValid = await verifyPassword(payload.password, user.passwordHash)
      if (!isPasswordValid) {
        throw new ValidationError('The password you entered is incorrect.')
      }
    }

    await this.authRepository.updateMfa(userId, null, false)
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
