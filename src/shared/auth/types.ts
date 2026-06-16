import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the auth module. */
export const AUTH_IPC_CHANNELS = {
  LOGIN: 'auth:login',
  LOGOUT: 'auth:logout',
  ME: 'auth:me',
  VERIFY_MFA_LOGIN: 'auth:verify-mfa-login',
  CHANGE_PASSWORD: 'auth:change-password',
  GENERATE_MFA_SECRET: 'auth:generate-mfa-secret',
  ENABLE_MFA: 'auth:enable-mfa',
  DISABLE_MFA: 'auth:disable-mfa'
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
  mfa_enabled: boolean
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

export type VerifyMfaLoginPayload = {
  userId: string
  code: string
}

export type ChangePasswordPayload = {
  token: string
  currentPassword?: string
  newPassword: string
}

export type GenerateMfaSecretResponseData = {
  secret: string
  qrCodeUrl: string
}

export type EnableMfaPayload = {
  token: string
  secret: string
  code: string
}

export type DisableMfaPayload = {
  token: string
  password?: string
}

export type LoginResultData =
  | { mfa_required: false; session: AuthSession }
  | { mfa_required: true; userId: string }

export type LoginResponse = IpcResult<LoginResultData>
export type VerifyMfaLoginResponse = IpcResult<AuthSession>
export type LogoutResponse = IpcResult<null>
/** `data` is null when there is no valid session (logged out or expired). */
export type MeResponse = IpcResult<AuthSession | null>
export type ChangePasswordResponse = IpcResult<null>
export type GenerateMfaSecretResponse = IpcResult<GenerateMfaSecretResponseData>
export type EnableMfaResponse = IpcResult<null>
export type DisableMfaResponse = IpcResult<null>
