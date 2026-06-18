import { useCallback, useEffect, useState } from 'react'

import type { UserDTO, UserShowPayload } from '@shared/user/types'

type UseUserShowState = {
  user: UserDTO | null
  error: string | null
  isLoading: boolean
}

/** Loads a single user account through the preload IPC bridge. */
export function useUserShow(
  payload: UserShowPayload
): UseUserShowState & { refresh: () => Promise<void> } {
  const [state, setState] = useState<UseUserShowState>({
    user: null,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.user?.show) {
        throw new Error(
          'User API is unavailable. Restart the app to reload the preload bridge (window.api.user.show).'
        )
      }

      const response = await window.api.user.show(payload)

      if (response.success) {
        setState({ user: response.data, error: null, isLoading: false })
      } else {
        setState({ user: null, error: response.error, isLoading: false })
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while loading the user.'
      setState({ user: null, error: message, isLoading: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload.id])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { ...state, refresh }
}
