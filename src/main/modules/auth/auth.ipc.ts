import { ipcMain } from 'electron'

import {
  AUTH_IPC_CHANNELS,
  type LoginPayload,
  type LoginResponse,
  type LogoutResponse,
  type MeResponse,
  type SessionTokenPayload
} from '@shared/auth/types'
import { AuthService, InvalidCredentialsError, ValidationError } from './auth.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof InvalidCredentialsError) {
    return { success: false as const, error: error.message, code: 'INVALID_CREDENTIALS' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the auth module. */
export function registerAuthIpc(authService: AuthService): void {
  ipcMain.handle(
    AUTH_IPC_CHANNELS.LOGIN,
    async (_event, payload: LoginPayload): Promise<LoginResponse> => {
      try {
        const session = await authService.login(payload)
        return { success: true, data: session }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while signing in.')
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
}
