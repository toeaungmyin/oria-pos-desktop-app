import { useCallback, useState } from 'react'
import type {
  StorePurchaseOrderPayload,
  StorePurchaseOrderResponse,
  PurchaseOrderDTO
} from '@shared/purchase-order/types'

type UsePurchaseOrderStoreState = {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
}

/** Creates purchase order records through the preload IPC bridge. */
export function usePurchaseOrderStore(): {
  record: PurchaseOrderDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StorePurchaseOrderPayload) => Promise<StorePurchaseOrderResponse>
  reset: () => void
} {
  const [state, setState] = useState<UsePurchaseOrderStoreState>({
    record: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StorePurchaseOrderPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.purchaseOrder?.store) {
        const response = {
          success: false as const,
          error:
            'Purchase Order API is unavailable. Restart the app to reload the preload bridge (window.api.purchaseOrder.store).',
          code: 'UNKNOWN' as const
        }
        setState({ record: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.purchaseOrder.store(payload)

      if (response.success) {
        setState({ record: response.data, error: null, isLoading: false })
      } else {
        setState({ record: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the purchase order.'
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
    store,
    reset
  }
}
