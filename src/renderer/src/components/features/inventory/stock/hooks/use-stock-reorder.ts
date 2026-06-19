import { useCallback, useState } from 'react'
import type { UpdateReorderLevelPayload, UpdateReorderLevelResponse } from '@shared/stock/types'

type UseStockReorderState = {
  isLoading: boolean
  error: string | null
}

export function useStockReorder(): {
  isLoading: boolean
  error: string | null
  updateReorderLevel: (payload: UpdateReorderLevelPayload) => Promise<UpdateReorderLevelResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseStockReorderState>({
    isLoading: false,
    error: null
  })

  const updateReorderLevel = useCallback(async (payload: UpdateReorderLevelPayload) => {
    setState({ isLoading: true, error: null })

    try {
      if (!window.api?.stock?.updateReorderLevel) {
        const response = {
          success: false as const,
          error:
            'Stock API is unavailable. Restart the app to reload the preload bridge (window.api.stock.updateReorderLevel).',
          code: 'UNKNOWN' as const
        }
        setState({ isLoading: false, error: response.error })
        return response
      }

      const response = await window.api.stock.updateReorderLevel(payload)

      if (response.success) {
        setState({ isLoading: false, error: null })
      } else {
        setState({ isLoading: false, error: response.error })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while updating reorder level.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ isLoading: false, error: message })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null })
  }, [])

  return {
    ...state,
    updateReorderLevel,
    reset
  }
}
