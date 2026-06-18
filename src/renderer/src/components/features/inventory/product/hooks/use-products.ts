import { useCallback, useEffect, useState } from 'react'
import type { ProductDTO } from '@shared/product/types'

type UseProductsState = {
  products: ProductDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
}

export function useProducts(options?: {
  search?: string
  category_id?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}): {
  products: ProductDTO[]
  total: number
  page: number
  pageSize: number
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const search = options?.search
  const category_id = options?.category_id
  const page = options?.page ?? 1
  const pageSize = options?.pageSize ?? 10
  const sortBy = options?.sortBy
  const sortOrder = options?.sortOrder

  const [state, setState] = useState<UseProductsState>({
    products: [],
    total: 0,
    page,
    pageSize,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.product?.index) {
        throw new Error('Product API is unavailable. Restart the app to reload the preload bridge.')
      }

      const response = await window.api.product.index({
        search,
        category_id,
        page,
        pageSize,
        sortBy,
        sortOrder
      })

      if (response.success) {
        setState({
          products: response.data.products,
          total: response.data.total,
          page: response.data.page,
          pageSize: response.data.pageSize,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          products: [],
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
          : 'An unexpected error occurred while loading products.'
      setState({
        products: [],
        total: 0,
        page,
        pageSize,
        error: message,
        isLoading: false
      })
    }
  }, [search, category_id, page, pageSize, sortBy, sortOrder])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
export default useProducts
