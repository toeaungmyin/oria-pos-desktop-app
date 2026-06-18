import { useCallback, useState } from 'react'

import type { RoleDTO, StoreRolePayload, StoreRoleResponse } from '@shared/role/types'

export function useRoleStore(): {
  role: RoleDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreRolePayload) => Promise<StoreRoleResponse>
  reset: () => void
} {
  const [role, setRole] = useState<RoleDTO | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const store = useCallback(async (payload: StoreRolePayload) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.role?.store) {
        const response = {
          success: false as const,
          error: 'Role API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.role.store(payload)

      if (response.success) {
        setRole(response.data)
      } else {
        setError(response.error)
      }

      return response
    } catch (storeError) {
      const message =
        storeError instanceof Error
          ? storeError.message
          : 'An unexpected error occurred while creating the role.'
      setError(message)
      return { success: false as const, error: message, code: 'UNKNOWN' as const }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setRole(null)
    setError(null)
  }, [])

  return { role, error, isLoading, store, reset }
}
