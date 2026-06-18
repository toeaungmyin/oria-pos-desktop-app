import { useCallback, useEffect, useState } from 'react'
import type { SettingsDTO } from '@shared/settings/types'

type UseSettingsState = {
  settings: SettingsDTO | null
  error: string | null
  isLoading: boolean
}

export function useSettings(): {
  settings: SettingsDTO | null
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const [state, setState] = useState<UseSettingsState>({
    settings: null,
    error: null,
    isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      if (!window.api?.settings?.get) {
        throw new Error(
          'Settings API is unavailable. Restart the app to reload the preload bridge (window.api.settings.get).'
        )
      }

      const response = await window.api.settings.get()

      if (response.success) {
        setState({
          settings: response.data,
          error: null,
          isLoading: false
        })
      } else {
        setState({
          settings: null,
          error: response.error,
          isLoading: false
        })
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An unexpected error occurred while loading settings.'
      setState({
        settings: null,
        error: message,
        isLoading: false
      })
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    ...state,
    refresh
  }
}
