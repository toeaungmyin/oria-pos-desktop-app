import { useCallback, useState } from 'react'

import type { RoleDTO, UpdateRolePayload, UpdateRoleResponse } from '@shared/role/types'

export function useRoleUpdate(): {
  error: string | null
  isLoading: boolean
  update: (payload: UpdateRolePayload) => Promise<UpdateRoleResponse>
  reset: () => void
} {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const update = useCallback(async (payload: UpdateRolePayload) => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.role?.update) {
        const response = {
          success: false as const,
          error: 'Role API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setError(response.error)
        return response
      }

      const response = await window.api.role.update(payload)

      if (!response.success) {
        setError(response.error)
      }

      return response
    } catch (updateError) {
      const message =
        updateError instanceof Error
          ? updateError.message
          : 'An unexpected error occurred while updating the role.'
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

export type { RoleDTO }
