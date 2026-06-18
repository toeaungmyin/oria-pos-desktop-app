import { ipcMain } from 'electron'

import {
  AUTH_IPC_CHANNELS,
  type LoginPayload,
  type LoginResponse,
  type LogoutResponse,
  type MeResponse,
  type SessionTokenPayload,
  type VerifyMfaLoginPayload,
  type VerifyMfaLoginResponse,
  type ChangePasswordPayload,
  type ChangePasswordResponse,
  type GenerateMfaSecretResponse,
  type EnableMfaPayload,
  type EnableMfaResponse,
  type DisableMfaPayload,
  type DisableMfaResponse
} from '@shared/auth/types'
import {
  AuthService,
  InvalidCredentialsError,
  ValidationError,
  MfaVerificationError
} from './auth.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof InvalidCredentialsError) {
    return { success: false as const, error: error.message, code: 'INVALID_CREDENTIALS' as const }
  }

  if (error instanceof MfaVerificationError) {
    return { success: false as const, error: error.message, code: 'INVALID_MFA_CODE' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

async function getAuthenticatedUserId(authService: AuthService, token: string): Promise<string> {
  const session = await authService.me(token)
  if (!session) {
    throw new ValidationError('Unauthorized. Please log in again.')
  }
  return session.user.id
}

/** Registers IPC transport handlers for the auth module. */
export function registerAuthIpc(authService: AuthService): void {
  ipcMain.handle(
    AUTH_IPC_CHANNELS.LOGIN,
    async (_event, payload: LoginPayload): Promise<LoginResponse> => {
      try {
        const result = await authService.login(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while signing in.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.VERIFY_MFA_LOGIN,
    async (_event, payload: VerifyMfaLoginPayload): Promise<VerifyMfaLoginResponse> => {
      try {
        const session = await authService.verifyMfaLogin(payload.userId, payload.code)
        return { success: true, data: session }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while verifying the MFA code.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.LOGOUT,
    async (_event, payload: SessionTokenPayload): Promise<LogoutResponse> => {
      try {
        authService.logout(payload.token)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while signing out.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.ME,
    async (_event, payload: SessionTokenPayload): Promise<MeResponse> => {
      try {
        const session = await authService.me(payload.token)
        return { success: true, data: session }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while restoring your session.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.CHANGE_PASSWORD,
    async (_event, payload: ChangePasswordPayload): Promise<ChangePasswordResponse> => {
      try {
        const userId = await getAuthenticatedUserId(authService, payload.token)
        await authService.changePassword(userId, {
          currentPassword: payload.currentPassword,
          newPassword: payload.newPassword
        })
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while changing your password.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.GENERATE_MFA_SECRET,
    async (_event, payload: SessionTokenPayload): Promise<GenerateMfaSecretResponse> => {
      try {
        const userId = await getAuthenticatedUserId(authService, payload.token)
        const secretData = await authService.generateMfaSecret(userId)
        return { success: true, data: secretData }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while generating the MFA secret.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.ENABLE_MFA,
    async (_event, payload: EnableMfaPayload): Promise<EnableMfaResponse> => {
      try {
        const userId = await getAuthenticatedUserId(authService, payload.token)
        await authService.enableMfa(userId, payload.secret, payload.code)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while enabling MFA.')
      }
    }
  )

  ipcMain.handle(
    AUTH_IPC_CHANNELS.DISABLE_MFA,
    async (_event, payload: DisableMfaPayload): Promise<DisableMfaResponse> => {
      try {
        const userId = await getAuthenticatedUserId(authService, payload.token)
        await authService.disableMfa(userId, { password: payload.password })
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while disabling MFA.')
      }
    }
  )
}
