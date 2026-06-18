import { useCallback, useState } from 'react'
import type {
  UpdateCategoryPayload,
  UpdateCategoryResponse,
  CategoryDTO
} from '@shared/category/types'

type UseCategoryUpdateState = {
  category: CategoryDTO | null
  error: string | null
  isLoading: boolean
}

/** Updates category records through the preload IPC bridge. */
export function useCategoryUpdate(): {
  category: CategoryDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateCategoryPayload) => Promise<UpdateCategoryResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseCategoryUpdateState>({
    category: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateCategoryPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.category?.update) {
        const response = {
          success: false as const,
          error:
            'Category API is unavailable. Restart the app to reload the preload bridge (window.api.category.update).',
          code: 'UNKNOWN' as const
        }
        setState({ category: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.category.update(payload)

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
          : 'An unexpected error occurred while updating the category.'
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
    update,
    reset
  }
}
