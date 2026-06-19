import { useCallback, useState } from 'react'
import type {
  UpdatePurchaseOrderStatusPayload,
  UpdatePurchaseOrderStatusResponse,
  PurchaseOrderShowPayload,
  PurchaseOrderDeleteResponse,
  PurchaseOrderDTO
} from '@shared/purchase-order/types'

type UsePurchaseOrderStatusState = {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
}

export function usePurchaseOrderStatus(): {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
  updateStatus: (payload: UpdatePurchaseOrderStatusPayload) => Promise<UpdatePurchaseOrderStatusResponse>
  remove: (payload: PurchaseOrderShowPayload) => Promise<PurchaseOrderDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UsePurchaseOrderStatusState>({
    record: null,
    error: null,
    isLoading: false
  })

  const updateStatus = useCallback(async (payload: UpdatePurchaseOrderStatusPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.purchaseOrder?.updateStatus) {
        const response = {
          success: false as const,
          error: 'Purchase Order API is unavailable. Restart the app.',
          code: 'UNKNOWN' as const
        }
        setState({ record: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.purchaseOrder.updateStatus(payload)

      if (response.success) {
        setState({ record: response.data, error: null, isLoading: false })
      } else {
        setState({ record: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ record: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const remove = useCallback(async (payload: PurchaseOrderShowPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.purchaseOrder?.delete) {
        const response = {
          success: false as const,
          error: 'Purchase Order API is unavailable. Restart the app.',
          code: 'UNKNOWN' as const
        }
        setState({ record: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.purchaseOrder.delete(payload)

      if (response.success) {
        setState({ record: null, error: null, isLoading: false })
      } else {
        setState({ record: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ record: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ record: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    updateStatus,
    remove,
    reset
  }
}
