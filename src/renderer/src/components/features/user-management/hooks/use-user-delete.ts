import { useCallback, useState } from 'react'

import type { UserDeleteResponse, UserShowPayload } from '@shared/user/types'

type UseUserDeleteState = {
  error: string | null
  isLoading: boolean
  removingId: string | null
}

/** Deletes user accounts through the preload IPC bridge. */
export function useUserDelete(): {
  error: string | null
  isLoading: boolean
  removingId: string | null
  remove: (payload: UserShowPayload) => Promise<UserDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseUserDeleteState>({
    error: null,
    isLoading: false,
    removingId: null
  })

  const remove = useCallback(async (payload: UserShowPayload) => {
    setState({ error: null, isLoading: true, removingId: payload.id })

    try {
      if (!window.api?.user?.delete) {
        const response = {
          success: false as const,
          error:
            'User API is unavailable. Restart the app to reload the preload bridge (window.api.user.delete).',
          code: 'UNKNOWN' as const
        }
        setState({ error: response.error, isLoading: false, removingId: null })
        return response
      }

      const response = await window.api.user.delete(payload)

      if (response.success) {
        setState({ error: null, isLoading: false, removingId: null })
      } else {
        setState({ error: response.error, isLoading: false, removingId: payload.id })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while removing the user.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ error: message, isLoading: false, removingId: payload.id })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ error: null, isLoading: false, removingId: null })
  }, [])

  return {
    ...state,
    remove,
    reset
  }
}
