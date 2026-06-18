import { create } from 'zustand'
import type { SettingsDTO } from '@shared/settings/types'

type SettingsState = {
  settings: SettingsDTO | null
  isLoading: boolean
  error: string | null
  bootstrap: () => Promise<void>
  updateSettings: (payload: { locale?: string; currency?: string; theme?: string; use_subunits?: boolean }) => Promise<boolean>
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  isLoading: false,
  error: null,
  bootstrap: async () => {
    set({ isLoading: true })
    try {
      const response = await window.api.settings.get()
      if (response.success) {
        set({ settings: response.data, error: null, isLoading: false })
      } else {
        set({ error: response.error, isLoading: false })
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },
  updateSettings: async (payload) => {
    set({ isLoading: true })
    try {
      const response = await window.api.settings.update(payload)
      if (response.success) {
        set({ settings: response.data, error: null, isLoading: false })
        return true
      } else {
        set({ error: response.error, isLoading: false })
        return false
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
      return false
    }
  }
}))
