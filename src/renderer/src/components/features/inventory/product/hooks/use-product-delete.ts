import { useCallback, useState } from 'react'
import type { ProductDeleteResponse } from '@shared/product/types'

type UseProductDeleteState = {
  error: string | null
  isLoading: boolean
}

export function useProductDelete(): {
  error: string | null
  isLoading: boolean
  remove: (id: string) => Promise<ProductDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseProductDeleteState>({
    error: null,
    isLoading: false
  })

  const remove = useCallback(async (id: string) => {
    setState({ isLoading: true, error: null })

    try {
      if (!window.api?.product?.delete) {
        const response = {
          success: false as const,
          error: 'Product API is unavailable. Restart the app to reload the preload bridge.',
          code: 'UNKNOWN' as const
        }
        setState({ error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.product.delete({ id })

      if (response.success) {
        setState({ error: null, isLoading: false })
      } else {
        setState({ error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while deleting the product.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ error: null, isLoading: false })
  }, [])

  return {
    ...state,
    remove,
    reset
  }
}
export default useProductDelete
