import { useState } from 'react'
import type { UpdateTransferStatusPayload, UpdateTransferStatusResponse } from '@shared/transfer/types'

export function useTransferStatus(): {
  updateStatus: (payload: UpdateTransferStatusPayload) => Promise<UpdateTransferStatusResponse>
  isLoading: boolean
  error: string | null
  reset: () => void
} {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateStatus = async (
    payload: UpdateTransferStatusPayload
  ): Promise<UpdateTransferStatusResponse> => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.transfer?.updateStatus) {
        throw new Error('Transfer API is unavailable.')
      }

      const response = await window.api.transfer.updateStatus(payload)
      if (!response.success) {
        setError(response.error)
      }
      return response
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update transfer status.'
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
    updateStatus,
    isLoading,
    error,
    reset
  }
}
