import { useCallback, useEffect, useState } from 'react'
import type { PurchaseOrderDTO, PurchaseOrderIndexPayload } from '@shared/purchase-order/types'

type UsePurchaseOrdersState = {
  records: PurchaseOrderDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

/** Loads purchase order lists through the preload IPC bridge. */
export function usePurchaseOrders(options?: PurchaseOrderIndexPayload): {
  records: PurchaseOrderDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const search = options?.search
  const supplierId = options?.supplier_id
  const status = options?.status
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 10
  const sortBy = options?.sortBy
  const sortOrder = options?.sortOrder

  const [state, setState] = useState<UsePurchaseOrdersState>({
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
      if (!window.api?.purchaseOrder?.index) {
        throw new Error(
          'Purchase Order API is unavailable. Restart the app to reload the preload bridge (window.api.purchaseOrder.index).'
        )
      }

      const response = await window.api.purchaseOrder.index({
        search,
        supplier_id: supplierId,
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
          : 'An unexpected error occurred while loading purchase orders.'
      setState({
        records: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [search, supplierId, status, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
