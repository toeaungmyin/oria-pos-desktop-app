import { useCallback, useState } from 'react'

import type { StoreUserPayload, StoreUserResponse, UserDTO } from '@shared/user/types'

type UseUserStoreState = {
  user: UserDTO | null
  error: string | null
  isLoading: boolean
}

/** Creates user accounts through the preload IPC bridge. */
export function useUserStore(): {
  user: UserDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreUserPayload) => Promise<StoreUserResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseUserStoreState>({
    user: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StoreUserPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.user?.store) {
        const response = {
          success: false as const,
          error:
            'User API is unavailable. Restart the app to reload the preload bridge (window.api.user.store).',
          code: 'UNKNOWN' as const
        }
        setState({ user: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.user.store(payload)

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
          : 'An unexpected error occurred while creating the user.'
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

  return {
    ...state,
    store,
    reset
  }
}
