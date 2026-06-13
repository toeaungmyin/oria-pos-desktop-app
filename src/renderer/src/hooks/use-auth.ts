import { SUPER_ADMIN_ROLE } from '@shared/auth/types'

import { useAuthStore } from '@/stores/auth-store'

/**
 * Reactive auth accessor for components. Re-renders when auth state changes.
 * Mirrors the imperative helpers in `@/lib/auth`.
 */
export function useAuth() {
  const status = useAuthStore((state) => state.status)
  const user = useAuthStore((state) => state.user)
  const login = useAuthStore((state) => state.login)
  const logout = useAuthStore((state) => state.logout)

  return {
    status,
    user,
    isAuthenticated: status === 'authenticated' && user !== null,
    hasRole: (role: string) => user?.roles.includes(role) ?? false,
    hasPermission: (permission: string) => {
      if (!user) return false
      if (user.roles.includes(SUPER_ADMIN_ROLE)) return true
      return user.permissions.includes(permission)
    },
    login,
    logout
  }
}
