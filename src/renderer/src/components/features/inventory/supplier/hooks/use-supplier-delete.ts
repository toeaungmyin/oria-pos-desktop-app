import { useCallback, useState } from 'react'
import type { SupplierShowPayload, SupplierDeleteResponse } from '@shared/supplier/types'

type UseSupplierDeleteState = {
  isLoading: boolean
  error: string | null
  removingId: string | null
}

/** Deletes supplier records through the preload IPC bridge. */
export function useSupplierDelete(): {
  isLoading: boolean
  error: string | null
  removingId: string | null
  remove: (payload: SupplierShowPayload) => Promise<SupplierDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseSupplierDeleteState>({
    isLoading: false,
    error: null,
    removingId: null
  })

  const remove = useCallback(async (payload: SupplierShowPayload) => {
    setState({ isLoading: true, error: null, removingId: payload.id })

    try {
      if (!window.api?.supplier?.delete) {
        const response = {
          success: false as const,
          error:
            'Supplier API is unavailable. Restart the app to reload the preload bridge (window.api.supplier.delete).',
          code: 'UNKNOWN' as const
        }
        setState({ isLoading: false, error: response.error, removingId: null })
        return response
      }

      const response = await window.api.supplier.delete(payload)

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
          : 'An unexpected error occurred while deleting the supplier.'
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
