import { ipcMain } from 'electron'
import {
  STOCK_IPC_CHANNELS,
  type GetStockLevelsPayload,
  type GetStockLevelsResponse,
  type AdjustStockPayload,
  type AdjustStockResponse,
  type UpdateReorderLevelPayload,
  type UpdateReorderLevelResponse
} from '@shared/stock/types'
import { StockService, ValidationError } from './stock.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }
  if (error instanceof Error) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the stock module. */
export function registerStockIpc(stockService: StockService): void {
  ipcMain.handle(
    STOCK_IPC_CHANNELS.GET_LEVELS,
    async (_event, payload: GetStockLevelsPayload): Promise<GetStockLevelsResponse> => {
      try {
        const levels = await stockService.getLevels(payload)
        return { success: true, data: levels }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading stock levels.')
      }
    }
  )

  ipcMain.handle(
    STOCK_IPC_CHANNELS.ADJUST,
    async (_event, payload: AdjustStockPayload): Promise<AdjustStockResponse> => {
      try {
        const updated = await stockService.adjust(payload)
        return { success: true, data: updated }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while adjusting stock level.')
      }
    }
  )

  ipcMain.handle(
    STOCK_IPC_CHANNELS.UPDATE_REORDER_LEVEL,
    async (_event, payload: UpdateReorderLevelPayload): Promise<UpdateReorderLevelResponse> => {
      try {
        const updated = await stockService.updateReorderLevel(payload)
        return { success: true, data: updated }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating reorder level.')
      }
    }
  )
}
