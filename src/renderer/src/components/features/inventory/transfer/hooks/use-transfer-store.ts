import { useState } from 'react'
import type { StoreTransferPayload, StoreTransferResponse } from '@shared/transfer/types'

export function useTransferStore(): {
  store: (payload: StoreTransferPayload) => Promise<StoreTransferResponse>
  isLoading: boolean
  error: string | null
  reset: () => void
} {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const store = async (payload: StoreTransferPayload): Promise<StoreTransferResponse> => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.transfer?.store) {
        throw new Error('Transfer API is unavailable.')
      }

      const response = await window.api.transfer.store(payload)
      if (!response.success) {
        setError(response.error)
      }
      return response
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create stock transfer.'
      setError(message)
      return { success: false, error: message, code: 'UNKNOWN' }
    } finally {
      setIsLoading(false)
    }
  }

  const reset = (): void => {
    setIsLoading(false)
    setError(null)
  }

  return {
    store,
    isLoading,
    error,
    reset
  }
}
