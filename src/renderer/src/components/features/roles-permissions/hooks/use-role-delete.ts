import { useCallback, useState } from 'react'

import type { RoleDeleteResponse, RoleShowPayload } from '@shared/role/types'

export function useRoleDelete(): {
  error: string | null
  isLoading: boolean
  removingId: string | null
  remove: (payload: RoleShowPayload) => Promise<RoleDeleteResponse>
  reset: () => void
} {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const remove = useCallback(async (payload: RoleShowPayload) => {
    setIsLoading(true)
    setRemovingId(payload.id)
    setError(null)

    try {
      if (!window.api?.role?.delete) {
        const response = {
          success: false as const,
          error: 'Role API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.role.delete(payload)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : 'An unexpected error occurred while removing the role.'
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
