import { useCallback, useState } from 'react'
import type { LocationShowPayload, LocationDeleteResponse } from '@shared/location/types'

type UseLocationDeleteState = {
  isLoading: boolean
  error: string | null
  removingId: string | null
}

/** Deletes location records through the preload IPC bridge. */
export function useLocationDelete(): {
  isLoading: boolean
  error: string | null
  removingId: string | null
  remove: (payload: LocationShowPayload) => Promise<LocationDeleteResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseLocationDeleteState>({
    isLoading: false,
    error: null,
    removingId: null
  })

  const remove = useCallback(async (payload: LocationShowPayload) => {
    setState({ isLoading: true, error: null, removingId: payload.id })

    try {
      if (!window.api?.location?.delete) {
        const response = {
          success: false as const,
          error:
            'Location API is unavailable. Restart the app to reload the preload bridge (window.api.location.delete).',
          code: 'UNKNOWN' as const
        }
        setState({ isLoading: false, error: response.error, removingId: null })
        return response
      }

      const response = await window.api.location.delete(payload)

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
          : 'An unexpected error occurred while deleting the location.'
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
