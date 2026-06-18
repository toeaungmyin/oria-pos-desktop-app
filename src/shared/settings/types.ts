import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the settings module. */
export const SETTINGS_IPC_CHANNELS = {
  GET: 'settings:get',
  UPDATE: 'settings:update'
} as const

export type SettingsIpcChannel = (typeof SETTINGS_IPC_CHANNELS)[keyof typeof SETTINGS_IPC_CHANNELS]

/** Settings DTO exposed to the presentation layer. */
export type SettingsDTO = {
  id: string
  is_data_seeded: boolean
  locale: string
  currency: string
  theme: string
  use_subunits: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Payload for updating application settings. */
export type UpdateSettingsPayload = {
  locale?: string
  currency?: string
  theme?: string
  use_subunits?: boolean
}

export type GetSettingsResponse = IpcResult<SettingsDTO>
export type UpdateSettingsResponse = IpcResult<SettingsDTO>
