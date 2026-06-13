import { useCallback, useState } from 'react'

import type {
  PermissionDTO,
  UpdatePermissionPayload,
  UpdatePermissionResponse
} from '@shared/permission/types'

export function usePermissionUpdate(): {
  error: string | null
  isLoading: boolean
  update: (payload: UpdatePermissionPayload) => Promise<UpdatePermissionResponse>
  reset: () => void
} {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const update = useCallback(async (payload: UpdatePermissionPayload) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.permission?.update) {
        const response = {
          success: false as const,
          error: 'Permission API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.permission.update(payload)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : 'An unexpected error occurred while updating the permission.'
      setError(message)
      return { success: false as const, error: message, code: 'UNKNOWN' as const }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
  }, [])

  return { error, isLoading, update, reset }
}

export type { PermissionDTO }
