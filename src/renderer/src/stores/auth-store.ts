import { create } from 'zustand'

import { mapLoginFormToPayload, type LoginFormValues } from '@shared/auth/schemas'
import type { AuthSession, AuthUser } from '@shared/auth/types'

const TOKEN_STORAGE_KEY = 'pos.auth.token'

/**
 * - `idle`        — store created, session not yet checked.
 * - `loading`     — validating a persisted token against the main process.
 * - `authenticated`   — a valid session is present.
 * - `unauthenticated` — no valid session (logged out, expired, or never logged in).
 */
export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated'

export type LoginResult =
  | { success: true; mfaRequired: false }
  | { success: true; mfaRequired: true; userId: string }
  | { success: false; error: string }

type AuthState = {
  status: AuthStatus
  user: AuthUser | null
  token: string | null
  expiresAt: string | null
  /** Validates any persisted token. Safe to call repeatedly; runs once per app load. */
  bootstrap: () => Promise<void>
  login: (values: LoginFormValues) => Promise<LoginResult>
  verifyMfaLogin: (userId: string, code: string) => Promise<LoginResult>
  logout: () => Promise<void>
}

function readPersistedToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function persistToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage failures (e.g. privacy mode); session simply won't persist.
  }
}

function applySession(session: AuthSession): Partial<AuthState> {
  persistToken(session.token)
  return {
    status: 'authenticated',
    user: session.user,
    token: session.token,
    expiresAt: session.expires_at
  }
}

function clearedState(): Partial<AuthState> {
  persistToken(null)
  return { status: 'unauthenticated', user: null, token: null, expiresAt: null }
}

let bootstrapPromise: Promise<void> | null = null

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'idle',
  user: null,
  token: null,
  expiresAt: null,

  bootstrap: async () => {
    if (bootstrapPromise) {
      return bootstrapPromise
    }

    bootstrapPromise = (async () => {
      const token = readPersistedToken()

      if (!token) {
        set(clearedState())
        return
      }

      set({ status: 'loading', token })

      try {
        const response = await window.api.auth.me({ token })

        if (response.success && response.data) {
          set(applySession(response.data))
        } else {
          set(clearedState())
        }
      } catch {
        set(clearedState())
      }
    })()

    try {
      await bootstrapPromise
    } finally {
      bootstrapPromise = null
    }
  },

  login: async (values) => {
    const response = await window.api.auth.login(mapLoginFormToPayload(values))

    if (response.success) {
      if (response.data.mfa_required) {
        return { success: true, mfaRequired: true, userId: response.data.userId }
      }
      set(applySession(response.data.session))
      return { success: true, mfaRequired: false }
    }

    return { success: false, error: response.error ?? 'An error occurred during login.' }
  },

  verifyMfaLogin: async (userId, code) => {
    const response = await window.api.auth.verifyMfaLogin({ userId, code })

    if (response.success) {
      set(applySession(response.data))
      return { success: true, mfaRequired: false }
    }

    return { success: false, error: response.error ?? 'Verification failed.' }
  },

  logout: async () => {
    const { token } = get()

    if (token) {
      try {
        await window.api.auth.logout({ token })
      } catch {
        // Clear locally regardless of transport failure.
      }
    }

    set(clearedState())
  }
}))
