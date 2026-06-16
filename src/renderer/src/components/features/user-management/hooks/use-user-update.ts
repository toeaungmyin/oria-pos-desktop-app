import { useCallback, useState } from 'react'

import type { UpdateUserPayload, UpdateUserResponse, UserDTO } from '@shared/user/types'

type UseUserUpdateState = {
  user: UserDTO | null
  error: string | null
  isLoading: boolean
}

/** Updates a user account through the preload IPC bridge. */
export function useUserUpdate(): {
  user: UserDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateUserPayload) => Promise<UpdateUserResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseUserUpdateState>({
    user: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateUserPayload): Promise<UpdateUserResponse> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.user?.update) {
        const response = {
          success: false as const,
          error:
            'User API is unavailable. Restart the app to reload the preload bridge (window.api.user.update).',
          code: 'UNKNOWN' as const
        }
        setState({ user: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.user.update(payload)

      if (response.success) {
        setState({ user: response.data, error: null, isLoading: false })
      } else {
        setState({ user: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while updating the user.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ user: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ user: null, error: null, isLoading: false })
  }, [])

  return { ...state, update, reset }
}
