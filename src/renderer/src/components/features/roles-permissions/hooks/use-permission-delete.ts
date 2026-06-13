import { useCallback, useState } from 'react'

import type { PermissionDeleteResponse, PermissionShowPayload } from '@shared/permission/types'

export function usePermissionDelete(): {
  error: string | null
  isLoading: boolean
  removingId: string | null
  remove: (payload: PermissionShowPayload) => Promise<PermissionDeleteResponse>
  reset: () => void
} {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const remove = useCallback(async (payload: PermissionShowPayload) => {
    setIsLoading(true)
    setRemovingId(payload.id)
    setError(null)

    try {
      if (!window.api?.permission?.delete) {
        const response = {
          success: false as const,
          error: 'Permission API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.permission.delete(payload)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : 'An unexpected error occurred while removing the permission.'
      setError(message)
      return { success: false as const, error: message, code: 'UNKNOWN' as const }
    } finally {
      setIsLoading(false)
      setRemovingId(null)
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
  }, [])

  return { error, isLoading, removingId, remove, reset }
}
