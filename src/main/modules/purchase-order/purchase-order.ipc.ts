import { ipcMain } from 'electron'
import {
  PURCHASE_ORDER_IPC_CHANNELS,
  type PurchaseOrderShowPayload,
  type PurchaseOrderShowResponse,
  type StorePurchaseOrderPayload,
  type StorePurchaseOrderResponse,
  type UpdatePurchaseOrderStatusPayload,
  type UpdatePurchaseOrderStatusResponse,
  type ReceivePurchaseOrderItemsPayload,
  type ReceivePurchaseOrderItemsResponse,
  type PurchaseOrderDeleteResponse,
  type PurchaseOrderIndexPayload,
  type PurchaseOrderIndexResponse
} from '@shared/purchase-order/types'
import {
  PurchaseOrderService,
  PurchaseOrderNotFoundError,
  OrderNumberAlreadyExistsError,
  InvalidStatusTransitionError,
  ValidationError
} from './purchase-order.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof OrderNumberAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof PurchaseOrderNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  if (error instanceof InvalidStatusTransitionError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the purchase order module. */
export function registerPurchaseOrderIpc(poService: PurchaseOrderService): void {
  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.INDEX,
    async (_event, payload?: PurchaseOrderIndexPayload): Promise<PurchaseOrderIndexResponse> => {
      try {
        const result = await poService.index(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading purchase orders.')
      }
    }
  )

  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.SHOW,
    async (_event, payload: PurchaseOrderShowPayload): Promise<PurchaseOrderShowResponse> => {
      try {
        const result = await poService.show(payload.id)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the purchase order.')
      }
    }
  )

  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.STORE,
    async (_event, payload: StorePurchaseOrderPayload): Promise<StorePurchaseOrderResponse> => {
      try {
        const result = await poService.store(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the purchase order.')
      }
    }
  )

  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.UPDATE_STATUS,
    async (
      _event,
      payload: UpdatePurchaseOrderStatusPayload
    ): Promise<UpdatePurchaseOrderStatusResponse> => {
      try {
        const result = await poService.updateStatus(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the status.')
      }
    }
  )

  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.RECEIVE_ITEMS,
    async (
      _event,
      payload: ReceivePurchaseOrderItemsPayload
    ): Promise<ReceivePurchaseOrderItemsResponse> => {
      try {
        const result = await poService.receiveItems(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while receiving items.')
      }
    }
  )

  ipcMain.handle(
    PURCHASE_ORDER_IPC_CHANNELS.DELETE,
    async (_event, payload: PurchaseOrderShowPayload): Promise<PurchaseOrderDeleteResponse> => {
      try {
        await poService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while removing the purchase order.')
      }
    }
  )
}
