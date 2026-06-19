import { useCallback, useEffect, useState } from 'react'
import type { StockAdjustmentDTO } from '@shared/adjustment/types'

type UseAdjustmentsState = {
  records: StockAdjustmentDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

export function useAdjustments(options?: {
  search?: string
  location_id?: string | null
  reason?: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS' | null
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  records: StockAdjustmentDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const search = options?.search
  const location_id = options?.location_id
  const reason = options?.reason
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 10
  const sortBy = options?.sortBy
  const sortOrder = options?.sortOrder

  const [state, setState] = useState<UseAdjustmentsState>({
    records: [],
    total: 0,
    page,
    pageSize,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.adjustment?.index) {
        throw new Error(
          'Adjustment API is unavailable. Restart the app to reload the preload bridge (window.api.adjustment.index).'
        )
      }

      const response = await window.api.adjustment.index({
        search,
        location_id,
        reason,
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
          : 'An unexpected error occurred while loading adjustments log.'
      setState({
        records: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [search, location_id, reason, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
