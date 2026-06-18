import { ipcMain } from 'electron'
import {
  SETTINGS_IPC_CHANNELS,
  type GetSettingsResponse,
  type UpdateSettingsPayload,
  type UpdateSettingsResponse
} from '@shared/settings/types'
import { SettingsService, ValidationError } from './settings.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the settings module. */
export function registerSettingsIpc(settingsService: SettingsService): void {
  ipcMain.handle(
    SETTINGS_IPC_CHANNELS.GET,
    async (): Promise<GetSettingsResponse> => {
      try {
        const settings = await settingsService.get()
        return { success: true, data: settings }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading settings.')
      }
    }
  )

  ipcMain.handle(
    SETTINGS_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateSettingsPayload): Promise<UpdateSettingsResponse> => {
      try {
        const settings = await settingsService.update(payload)
        return { success: true, data: settings }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating settings.')
      }
    }
  )
}
