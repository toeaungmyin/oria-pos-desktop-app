import { ipcMain } from 'electron'
import {
  SUPPLIER_IPC_CHANNELS,
  type SupplierShowPayload,
  type SupplierShowResponse,
  type StoreSupplierPayload,
  type StoreSupplierResponse,
  type UpdateSupplierPayload,
  type UpdateSupplierResponse,
  type SupplierDeleteResponse,
  type SupplierIndexPayload,
  type SupplierIndexResponse
} from '@shared/supplier/types'
import {
  SupplierService,
  SupplierNotFoundError,
  SupplierNameAlreadyExistsError,
  SupplierHasActivePurchaseOrdersError,
  ValidationError
} from './supplier.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof SupplierNameAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof SupplierNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  if (error instanceof SupplierHasActivePurchaseOrdersError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the supplier module. */
export function registerSupplierIpc(supplierService: SupplierService): void {
  ipcMain.handle(
    SUPPLIER_IPC_CHANNELS.INDEX,
    async (_event, payload?: SupplierIndexPayload): Promise<SupplierIndexResponse> => {
      try {
        const suppliers = await supplierService.index(payload)
        return { success: true, data: suppliers }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading suppliers.')
      }
    }
  )

  ipcMain.handle(
    SUPPLIER_IPC_CHANNELS.SHOW,
    async (_event, payload: SupplierShowPayload): Promise<SupplierShowResponse> => {
      try {
        const supplier = await supplierService.show(payload.id)
        return { success: true, data: supplier }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the supplier.')
      }
    }
  )

  ipcMain.handle(
    SUPPLIER_IPC_CHANNELS.STORE,
    async (_event, payload: StoreSupplierPayload): Promise<StoreSupplierResponse> => {
      try {
        const supplier = await supplierService.store(payload)
        return { success: true, data: supplier }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the supplier.')
      }
    }
  )

  ipcMain.handle(
    SUPPLIER_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateSupplierPayload): Promise<UpdateSupplierResponse> => {
      try {
        const supplier = await supplierService.update(payload)
        return { success: true, data: supplier }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the supplier.')
      }
    }
  )

  ipcMain.handle(
    SUPPLIER_IPC_CHANNELS.DELETE,
    async (_event, payload: SupplierShowPayload): Promise<SupplierDeleteResponse> => {
      try {
        await supplierService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the supplier.')
      }
    }
  )
}
