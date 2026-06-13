import { useCallback, useEffect, useState } from 'react'

import type { UserDTO } from '@shared/user/types'

type UseUsersState = {
  users: UserDTO[]
  error: string | null
  isLoading: boolean
}

/** Loads user accounts through the preload IPC bridge. */
export function useUsers(): {
  users: UserDTO[]
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const [state, setState] = useState<UseUsersState>({
    users: [],
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.user?.index) {
        throw new Error(
          'User API is unavailable. Restart the app to reload the preload bridge (window.api.user.index).'
        )
      }

      const response = await window.api.user.index()

      if (response.success) {
        setState({ users: response.data, error: null, isLoading: false })
      } else {
        setState({ users: [], error: response.error, isLoading: false })
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred while loading users.'
      setState({ users: [], error: message, isLoading: false })
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
