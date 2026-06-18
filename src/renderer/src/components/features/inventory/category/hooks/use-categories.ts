import { useCallback, useEffect, useState } from 'react'
import type { CategoryDTO } from '@shared/category/types'

type UseCategoriesState = {
  categories: CategoryDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

/** Loads category list through the preload IPC bridge. */
export function useCategories(options?: {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  categories: CategoryDTO[]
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

  const [state, setState] = useState<UseCategoriesState>({
    categories: [],
    total: 0,
    page,
    pageSize,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.category?.index) {
        throw new Error(
          'Category API is unavailable. Restart the app to reload the preload bridge (window.api.category.index).'
        )
      }

      const response = await window.api.category.index({
        search,
        page,
        pageSize,
        sortBy,
        sortOrder
      })

      if (response.success) {
        setState({
          categories: response.data.categories,
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          categories: [],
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
          : 'An unexpected error occurred while loading categories.'
      setState({
        categories: [],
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
