import { ipcMain } from 'electron'
import {
  TRANSFER_IPC_CHANNELS,
  type TransferIndexPayload,
  type TransferIndexResponse,
  type StoreTransferPayload,
  type StoreTransferResponse,
  type UpdateTransferStatusPayload,
  type UpdateTransferStatusResponse,
  type TransferShowResponse
} from '@shared/transfer/types'
import { TransferService, ValidationError, TransferNotFoundError } from './transfer.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }
  if (error instanceof TransferNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }
  if (error instanceof Error) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the transfer module. */
export function registerTransferIpc(transferService: TransferService): void {
  ipcMain.handle(
    TRANSFER_IPC_CHANNELS.INDEX,
    async (_event, payload?: TransferIndexPayload): Promise<TransferIndexResponse> => {
      try {
        const result = await transferService.index(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading transfer orders.')
      }
    }
  )

  ipcMain.handle(
    TRANSFER_IPC_CHANNELS.SHOW,
    async (_event, payload: { id: string }): Promise<TransferShowResponse> => {
      try {
        const result = await transferService.show(payload.id)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the transfer order details.')
      }
    }
  )

  ipcMain.handle(
    TRANSFER_IPC_CHANNELS.STORE,
    async (_event, payload: StoreTransferPayload): Promise<StoreTransferResponse> => {
      try {
        const result = await transferService.store(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the transfer order.')
      }
    }
  )

  ipcMain.handle(
    TRANSFER_IPC_CHANNELS.UPDATE_STATUS,
    async (_event, payload: UpdateTransferStatusPayload): Promise<UpdateTransferStatusResponse> => {
      try {
        const result = await transferService.updateStatus(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the transfer status.')
      }
    }
  )
}
