import { useCallback, useState } from 'react'
import type {
  UpdateLocationPayload,
  UpdateLocationResponse,
  LocationDTO
} from '@shared/location/types'

type UseLocationUpdateState = {
  location: LocationDTO | null
  error: string | null
  isLoading: boolean
}

/** Updates location records through the preload IPC bridge. */
export function useLocationUpdate(): {
  location: LocationDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateLocationPayload) => Promise<UpdateLocationResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseLocationUpdateState>({
    location: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateLocationPayload) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.location?.update) {
        const response = {
          success: false as const,
          error:
            'Location API is unavailable. Restart the app to reload the preload bridge (window.api.location.update).',
          code: 'UNKNOWN' as const
        }
        setState({ location: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.location.update(payload)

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
          : 'An unexpected error occurred while updating the location.'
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
    update,
    reset
  }
}
