import { useCallback, useState } from 'react'
import type { UpdateProductPayload, UpdateProductResponse, ProductDTO } from '@shared/product/types'

type UseProductUpdateState = {
  product: ProductDTO | null
  error: string | null
  isLoading: boolean
}

export function useProductUpdate(): {
  product: ProductDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateProductPayload) => Promise<UpdateProductResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseProductUpdateState>({
    product: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateProductPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.product?.update) {
        const response = {
          success: false as const,
          error: 'Product API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setState({ product: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.product.update(payload)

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
          : 'An unexpected error occurred while updating the product.'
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
    update,
    reset
  }
}
export default useProductUpdate
