import { useCallback, useState } from 'react'
import type { UpdateSettingsPayload, UpdateSettingsResponse, SettingsDTO } from '@shared/settings/types'

type UseSettingsUpdateState = {
  settings: SettingsDTO | null
  error: string | null
  isLoading: boolean
}

export function useSettingsUpdate(): {
  settings: SettingsDTO | null
  error: string | null
  isLoading: boolean
  update: (payload: UpdateSettingsPayload) => Promise<UpdateSettingsResponse>
  reset: () => void
} {
  const [state, setState] = useState<UseSettingsUpdateState>({
    settings: null,
    error: null,
    isLoading: false
  })

  const update = useCallback(async (payload: UpdateSettingsPayload): Promise<UpdateSettingsResponse> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.settings?.update) {
        const response = {
          success: false as const,
          error:
            'Settings API is unavailable. Restart the app to reload the preload bridge (window.api.settings.update).',
          code: 'UNKNOWN' as const
        }
        setState({ settings: null, error: response.error, isLoading: false })
        return response
      }

      const response = await window.api.settings.update(payload)

      if (response.success) {
        setState({ settings: response.data, error: null, isLoading: false })
      } else {
        setState({ settings: null, error: response.error, isLoading: false })
      }

      return response
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while updating settings.'
      const response = {
        success: false as const,
        error: message,
        code: 'UNKNOWN' as const
      }
      setState({ settings: null, error: message, isLoading: false })
      return response
    }
  }, [])

  const reset = useCallback(() => {
    setState({ settings: null, error: null, isLoading: false })
  }, [])

  return { ...state, update, reset }
}
