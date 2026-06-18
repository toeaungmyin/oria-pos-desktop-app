import { useEffect, useState } from 'react'
import type { ProductDTO } from '@shared/product/types'

type UseProductShowState = {
  product: ProductDTO | null
  error: string | null
  isLoading: boolean
}

export function useProductShow(options: {
  id: string
}): UseProductShowState & { refresh: () => Promise<void> } {
  const { id } = options
  const [state, setState] = useState<UseProductShowState>({
    product: null,
    error: null,
    isLoading: true
  })

  const refresh = async (): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      if (!window.api?.product?.show) {
        throw new Error('Product API is unavailable.')
      }

      const response = await window.api.product.show({ id })
      if (response.success) {
        setState({
          product: response.data,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          product: null,
          error: response.error,
          isLoading: false
        })
      }
    } catch (err) {
      setState({
        product: null,
        error: err instanceof Error ? err.message : 'Failed to load product.',
        isLoading: false
      })
    }
  }

  useEffect(() => {
    void refresh()
  }, [id])

  return {
    ...state,
    refresh
  }
}
export default useProductShow
