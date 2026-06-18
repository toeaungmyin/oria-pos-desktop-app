import { useCallback, useState } from 'react'

import type {
  PermissionDTO,
  StorePermissionPayload,
  StorePermissionResponse
} from '@shared/permission/types'

export function usePermissionStore(): {
  permission: PermissionDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StorePermissionPayload) => Promise<StorePermissionResponse>
  reset: () => void
} {
  const [permission, setPermission] = useState<PermissionDTO | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const store = useCallback(async (payload: StorePermissionPayload) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.permission?.store) {
        const response = {
          success: false as const,
          error: 'Permission API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.permission.store(payload)

      if (response.success) {
        setPermission(response.data)
      } else {
        setError(response.error)
      }

      return response
    } catch (storeError) {
      const message =
        storeError instanceof Error
          ? storeError.message
          : 'An unexpected error occurred while creating the permission.'
      setError(message)
      return { success: false as const, error: message, code: 'UNKNOWN' as const }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setPermission(null)
    setError(null)
  }, [])

  return { permission, error, isLoading, store, reset }
}
