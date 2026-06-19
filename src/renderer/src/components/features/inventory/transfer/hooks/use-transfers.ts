import { useCallback, useEffect, useState } from 'react'
import type { StockTransferDTO, TransferIndexPayload } from '@shared/transfer/types'

type UseTransfersState = {
  records: StockTransferDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

export function useTransfers(options?: TransferIndexPayload): {
  records: StockTransferDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const search = options?.search
  const from_location_id = options?.from_location_id
  const to_location_id = options?.to_location_id
  const status = options?.status
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 10
  const sortBy = options?.sortBy
  const sortOrder = options?.sortOrder

  const [state, setState] = useState<UseTransfersState>({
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
      if (!window.api?.transfer?.index) {
        throw new Error(
          'Transfer API is unavailable. Restart the app to reload the preload bridge (window.api.transfer.index).'
        )
      }

      const response = await window.api.transfer.index({
        search,
        from_location_id,
        to_location_id,
        status,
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
          : 'An unexpected error occurred while loading transfers log.'
      setState({
        records: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [search, from_location_id, to_location_id, status, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
