import { useCallback, useState } from 'react'
import type {
  StoreLocationPayload,
  StoreLocationResponse,
  LocationDTO
} from '@shared/location/types'

type UseLocationStoreState = {
  location: LocationDTO | null
  error: string | null
  isLoading: boolean
}

/** Creates location records through the preload IPC bridge. */
export function useLocationStore(): {
  location: LocationDTO | null
  error: string | null
  isLoading: boolean
  store: (payload: StoreLocationPayload) => Promise<StoreLocationResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseLocationStoreState>({
    location: null,
    error: null,
    isLoading: false
  })

  const store = useCallback(async (payload: StoreLocationPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.location?.store) {
        const response = {
          success: false as const,
          error:
            'Location API is unavailable. Restart the app to reload the preload bridge (window.api.location.store).',
          code: 'UNKNOWN' as const
        }
        setState({ location: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.location.store(payload)

      if (response.success) {
        setState({ location: response.data, error: null, isLoading: false })
      } else {
        setState({ location: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while creating the location.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ location: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ location: null, error: null, isLoading: false })
  }, [])

  return {
    ...state,
    store,
    reset
  }
}
