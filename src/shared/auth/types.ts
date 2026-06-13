import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the auth module. */
export const AUTH_IPC_CHANNELS = {
  LOGIN: 'auth:login',
  LOGOUT: 'auth:logout',
  ME: 'auth:me'
} as const

export type AuthIpcChannel = (typeof AUTH_IPC_CHANNELS)[keyof typeof AUTH_IPC_CHANNELS]

/** Role that implicitly grants every permission (checked by auth helpers). */
export const SUPER_ADMIN_ROLE = 'super-admin'

/**
 * Authenticated user projection exposed to the renderer. Never includes the
 * password hash. Roles and permissions are flattened name lists so the UI can
 * gate features without additional lookups.
 */
export type AuthUser = {
  id: string
  name: string
  username: string
  email: string | null
  phone_number: string | null
  roles: string[]
  permissions: string[]
  last_login_at: string | null
  created_at: string
}

/** Authenticated session returned to the renderer after login or rehydration. */
export type AuthSession = {
  token: string
  /** ISO timestamp at which the session token stops being valid. */
  expires_at: string
  user: AuthUser
}

/** Credentials submitted from the login form. */
export type LoginPayload = {
  /** Username or phone number — a single identifier field. */
  identifier: string
  password: string
}

/** Payload carrying an opaque session token. */
export type SessionTokenPayload = {
  token: string
}

export type LoginResponse = IpcResult<AuthSession>
export type LogoutResponse = IpcResult<null>
/** `data` is null when there is no valid session (logged out or expired). */
export type MeResponse = IpcResult<AuthSession | null>
