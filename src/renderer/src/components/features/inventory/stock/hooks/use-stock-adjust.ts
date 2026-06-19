import { useCallback, useState } from 'react'
import type { AdjustStockPayload, AdjustStockResponse } from '@shared/stock/types'

type UseStockAdjustState = {
  isLoading: boolean
  error: string | null
}

export function useStockAdjust(): {
  isLoading: boolean
  error: string | null
  adjust: (payload: AdjustStockPayload) => Promise<AdjustStockResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseStockAdjustState>({
    isLoading: false,
    error: null
  })

  const adjust = useCallback(async (payload: AdjustStockPayload) => {
    setState({ isLoading: true, error: null })

    try {
      if (!window.api?.stock?.adjust) {
        const response = {
          success: false as const,
          error:
            'Stock API is unavailable. Restart the app to reload the preload bridge (window.api.stock.adjust).',
          code: 'UNKNOWN' as const
        }
        setState({ isLoading: false, error: response.error })
        return response
      }

      const response = await window.api.stock.adjust(payload)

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
          : 'An unexpected error occurred while adjusting stock level.'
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
    adjust,
    reset
  }
}
