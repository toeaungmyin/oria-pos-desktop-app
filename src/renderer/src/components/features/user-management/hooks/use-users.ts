import { useCallback, useEffect, useState } from 'react'

import type { UserDTO } from '@shared/user/types'

type UseUsersState = {
  users: UserDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

/** Loads user accounts through the preload IPC bridge. */
export function useUsers(options?: {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  users: UserDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const search = options?.search
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 10
  const sortBy = options?.sortBy
  const sortOrder = options?.sortOrder

  const [state, setState] = useState<UseUsersState>({
    users: [],
    total: 0,
    page,
    pageSize,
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

      const response = await window.api.user.index({
        search,
        page,
        pageSize,
        sortBy,
        sortOrder
      })

      if (response.success) {
        setState({
          users: response.data.users,
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          users: [],
          total: 0,
          page,
          pageSize,
          error: response.error,
          isLoading: false
        })
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred while loading users.'
      setState({
        users: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [search, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
