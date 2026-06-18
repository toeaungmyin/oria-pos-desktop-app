import { useCallback, useState } from 'react'
import type { StoreProductPayload, StoreProductResponse, ProductDTO } from '@shared/product/types'

type UseProductStoreState = {
  product: ProductDTO | null
  error: string | null
  isLoading: boolean
}

export function useProductStore(): {
  product: ProductDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreProductPayload) => Promise<StoreProductResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseProductStoreState>({
    product: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StoreProductPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.product?.store) {
        const response = {
          success: false as const,
          error: 'Product API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setState({ product: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.product.store(payload)

      if (response.success) {
        setState({ product: response.data, error: null, isLoading: false })
      } else {
        setState({ product: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the product.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ product: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ product: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    store,
    reset
  }
}
export default useProductStore
