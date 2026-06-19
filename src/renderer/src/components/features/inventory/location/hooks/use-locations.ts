import { useCallback, useEffect, useState } from 'react'
import type { LocationDTO } from '@shared/location/types'

type UseLocationsState = {
  locations: LocationDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

/** Loads location list through the preload IPC bridge. */
export function useLocations(options?: {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  locations: LocationDTO[]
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

  const [state, setState] = useState<UseLocationsState>({
    locations: [],
    total: 0,
    page,
    pageSize,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.location?.index) {
        throw new Error(
          'Location API is unavailable. Restart the app to reload the preload bridge (window.api.location.index).'
        )
      }

      const response = await window.api.location.index({
        search,
        page,
        pageSize,
        sortBy,
        sortOrder
      })

      if (response.success) {
        setState({
          locations: response.data.locations,
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          locations: [],
          total: 0,
          page,
          pageSize,
          error: response.error,
          isLoading: false
        })
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while loading locations.'
      setState({
        locations: [],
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
