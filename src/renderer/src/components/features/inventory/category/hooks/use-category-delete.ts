import { useCallback, useState } from 'react'
import type { CategoryShowPayload, CategoryDeleteResponse } from '@shared/category/types'

type UseCategoryDeleteState = {
  isLoading: boolean
  error: string | null
  removingId: string | null
}

/** Deletes category records through the preload IPC bridge. */
export function useCategoryDelete(): {
  isLoading: boolean
  error: string | null
  removingId: string | null
  remove: (payload: CategoryShowPayload) => Promise<CategoryDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseCategoryDeleteState>({
    isLoading: false,
    error: null,
    removingId: null
  })

  const remove = useCallback(async (payload: CategoryShowPayload) => {
    setState({ isLoading: true, error: null, removingId: payload.id })

    try {
      if (!window.api?.category?.delete) {
        const response = {
          success: false as const,
          error:
            'Category API is unavailable. Restart the app to reload the preload bridge (window.api.category.delete).',
          code: 'UNKNOWN' as const
        }
        setState({ isLoading: false, error: response.error, removingId: null })
        return response
      }

      const response = await window.api.category.delete(payload)

      if (response.success) {
        setState({ isLoading: false, error: null, removingId: null })
      } else {
        setState({ isLoading: false, error: response.error, removingId: null })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while deleting the category.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ isLoading: false, error: message, removingId: null })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null, removingId: null })
  }, [])

  return {
    ...state,
    remove,
    reset
  }
}
