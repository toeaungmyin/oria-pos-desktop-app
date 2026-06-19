import { ipcMain } from 'electron'
import {
  ADJUSTMENT_IPC_CHANNELS,
  type AdjustmentIndexPayload,
  type AdjustmentIndexResponse
} from '@shared/adjustment/types'
import { AdjustmentService, ValidationError } from './adjustment.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the adjustment module. */
export function registerAdjustmentIpc(adjustmentService: AdjustmentService): void {
  ipcMain.handle(
    ADJUSTMENT_IPC_CHANNELS.INDEX,
    async (_event, payload?: AdjustmentIndexPayload): Promise<AdjustmentIndexResponse> => {
      try {
        const result = await adjustmentService.index(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading adjustments log.')
      }
    }
  )
}
