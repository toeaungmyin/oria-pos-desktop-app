import { ipcMain } from 'electron'
import {
  PRODUCT_IPC_CHANNELS,
  type ProductIndexPayload,
  type ProductIndexResponse,
  type ProductShowPayload,
  type ProductShowResponse,
  type StoreProductPayload,
  type StoreProductResponse,
  type UpdateProductPayload,
  type UpdateProductResponse,
  type ProductDeleteResponse
} from '@shared/product/types'
import {
  ProductService,
  ProductNotFoundError,
  ProductNameAlreadyExistsError,
  SkuAlreadyExistsError,
  CategoryNotFoundError,
  ProductValidationError
} from './product.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ProductValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof ProductNameAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof SkuAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'SKU_EXISTS' as const }
  }

  if (error instanceof ProductNotFoundError || error instanceof CategoryNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

export function registerProductIpc(productService: ProductService): void {
  ipcMain.handle(
    PRODUCT_IPC_CHANNELS.INDEX,
    async (_event, payload?: ProductIndexPayload): Promise<ProductIndexResponse> => {
      try {
        const result = await productService.index(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading products.')
      }
    }
  )

  ipcMain.handle(
    PRODUCT_IPC_CHANNELS.SHOW,
    async (_event, payload: ProductShowPayload): Promise<ProductShowResponse> => {
      try {
        const result = await productService.show(payload.id)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the product.')
      }
    }
  )

  ipcMain.handle(
    PRODUCT_IPC_CHANNELS.STORE,
    async (_event, payload: StoreProductPayload): Promise<StoreProductResponse> => {
      try {
        const result = await productService.store(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the product.')
      }
    }
  )

  ipcMain.handle(
    PRODUCT_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateProductPayload): Promise<UpdateProductResponse> => {
      try {
        const result = await productService.update(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the product.')
      }
    }
  )

  ipcMain.handle(
    PRODUCT_IPC_CHANNELS.DELETE,
    async (_event, payload: ProductShowPayload): Promise<ProductDeleteResponse> => {
      try {
        await productService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the product.')
      }
    }
  )
}
