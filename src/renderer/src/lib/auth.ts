import { SUPER_ADMIN_ROLE } from '@shared/auth/types'
import type { AuthUser } from '@shared/auth/types'

import { useAuthStore } from '@/stores/auth-store'

/**
 * Imperative auth helpers for use outside React render (route guards, event
 * handlers, services). Inside components prefer the reactive `useAuth` hook so
 * the UI re-renders on auth changes.
 */

export function getCurrentUser(): AuthUser | null {
  return useAuthStore.getState().user
}

export function isAuthenticated(): boolean {
  const { status, user } = useAuthStore.getState()
  return status === 'authenticated' && user !== null
}

export function hasRole(role: string): boolean {
  const user = useAuthStore.getState().user
  return user?.roles.includes(role) ?? false
}

export function hasPermission(permission: string): boolean {
  const user = useAuthStore.getState().user

  if (!user) {
    return false
  }

  // Super admins implicitly hold every permission.
  if (user.roles.includes(SUPER_ADMIN_ROLE)) {
    return true
  }

  return user.permissions.includes(permission)
}
