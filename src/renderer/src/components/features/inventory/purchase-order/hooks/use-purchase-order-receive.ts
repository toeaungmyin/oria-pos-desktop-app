import { useCallback, useState } from 'react'
import type {
  ReceivePurchaseOrderItemsPayload,
  ReceivePurchaseOrderItemsResponse,
  PurchaseOrderDTO
} from '@shared/purchase-order/types'

type UsePurchaseOrderReceiveState = {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
}

export function usePurchaseOrderReceive(): {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
  receive: (payload: ReceivePurchaseOrderItemsPayload) => Promise<ReceivePurchaseOrderItemsResponse>
  reset: () => void
} {
  const [state, setState] = useState<UsePurchaseOrderReceiveState>({
    record: null,
    error: null,
    isLoading: false
  })

  const receive = useCallback(async (payload: ReceivePurchaseOrderItemsPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.purchaseOrder?.receiveItems) {
        const response = {
          success: false as const,
          error: 'Purchase Order API is unavailable. Restart the app.',
          code: 'UNKNOWN' as const
        }
        setState({ record: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.purchaseOrder.receiveItems(payload)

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

  const reset = useCallback(() => {
    setState({ record: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    receive,
    reset
  }
}
