import { useCallback, useEffect, useState } from 'react'
import type { StockItemDTO } from '@shared/stock/types'

type UseStockLevelsState = {
  records: StockItemDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

export function useStockLevels(options: {
  location_id: string
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  records: StockItemDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const { location_id, search, page = 1, pageSize = 10, sortBy, sortOrder } = options

  const [state, setState] = useState<UseStockLevelsState>({
    records: [],
    total: 0,
    page,
    pageSize,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    if (!location_id) {
      setState((prev) => ({ ...prev, isLoading: false, records: [], total: 0 }))
      return
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.stock?.getLevels) {
        throw new Error(
          'Stock API is unavailable. Restart the app to reload the preload bridge (window.api.stock.getLevels).'
        )
      }

      const response = await window.api.stock.getLevels({
        location_id,
        search,
        page,
        pageSize,
        sortBy,
        sortOrder
      })

      if (response.success) {
        setState({
          records: response.data.records,
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          records: [],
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
          : 'An unexpected error occurred while loading stock levels.'
      setState({
        records: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [location_id, search, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
