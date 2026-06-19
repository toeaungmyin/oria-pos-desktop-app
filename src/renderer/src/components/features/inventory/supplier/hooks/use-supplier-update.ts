import { useCallback, useState } from 'react'
import type {
  UpdateSupplierPayload,
  UpdateSupplierResponse,
  SupplierDTO
} from '@shared/supplier/types'

type UseSupplierUpdateState = {
  supplier: SupplierDTO | null
  error: string | null
  isLoading: boolean
}

/** Updates supplier records through the preload IPC bridge. */
export function useSupplierUpdate(): {
  supplier: SupplierDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateSupplierPayload) => Promise<UpdateSupplierResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseSupplierUpdateState>({
    supplier: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateSupplierPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.supplier?.update) {
        const response = {
          success: false as const,
          error:
            'Supplier API is unavailable. Restart the app to reload the preload bridge (window.api.supplier.update).',
          code: 'UNKNOWN' as const
        }
        setState({ supplier: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.supplier.update(payload)

      if (response.success) {
        setState({ supplier: response.data, error: null, isLoading: false })
      } else {
        setState({ supplier: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while updating the supplier.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ supplier: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ supplier: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    update,
    reset
  }
}
