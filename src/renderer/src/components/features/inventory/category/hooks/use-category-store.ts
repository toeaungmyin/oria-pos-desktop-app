import { useCallback, useState } from 'react'
import type {
  StoreCategoryPayload,
  StoreCategoryResponse,
  CategoryDTO
} from '@shared/category/types'

type UseCategoryStoreState = {
  category: CategoryDTO | null
  error: string | null
  isLoading: boolean
}

/** Creates category records through the preload IPC bridge. */
export function useCategoryStore(): {
  category: CategoryDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreCategoryPayload) => Promise<StoreCategoryResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseCategoryStoreState>({
    category: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StoreCategoryPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.category?.store) {
        const response = {
          success: false as const,
          error:
            'Category API is unavailable. Restart the app to reload the preload bridge (window.api.category.store).',
          code: 'UNKNOWN' as const
        }
        setState({ category: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.category.store(payload)

      if (response.success) {
        setState({ category: response.data, error: null, isLoading: false })
      } else {
        setState({ category: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the category.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ category: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ category: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    store,
    reset
  }
}
