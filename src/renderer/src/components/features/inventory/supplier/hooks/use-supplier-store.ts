import { useCallback, useState } from 'react'
import type {
  StoreSupplierPayload,
  StoreSupplierResponse,
  SupplierDTO
} from '@shared/supplier/types'

type UseSupplierStoreState = {
  supplier: SupplierDTO | null
  error: string | null
  isLoading: boolean
}

/** Creates supplier records through the preload IPC bridge. */
export function useSupplierStore(): {
  supplier: SupplierDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreSupplierPayload) => Promise<StoreSupplierResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseSupplierStoreState>({
    supplier: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StoreSupplierPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.supplier?.store) {
        const response = {
          success: false as const,
          error:
            'Supplier API is unavailable. Restart the app to reload the preload bridge (window.api.supplier.store).',
          code: 'UNKNOWN' as const
        }
        setState({ supplier: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.supplier.store(payload)

      if (response.success) {
        setState({ supplier: response.data, error: null, isLoading: false })
      } else {
        setState({ supplier: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the supplier.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ supplier: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ supplier: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    store,
    reset
  }
}
