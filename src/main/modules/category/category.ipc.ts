import { ipcMain } from 'electron'

import {
  CATEGORY_IPC_CHANNELS,
  type CategoryShowPayload,
  type CategoryShowResponse,
  type StoreCategoryPayload,
  type StoreCategoryResponse,
  type UpdateCategoryPayload,
  type UpdateCategoryResponse,
  type CategoryDeleteResponse,
  type CategoryIndexPayload,
  type CategoryIndexResponse
} from '@shared/category/types'
import {
  CategoryService,
  CategoryNotFoundError,
  CategoryNameAlreadyExistsError,
  ParentCategoryNotFoundError,
  CircularCategoryReferenceError,
  CategoryNotEmptyError,
  ValidationError
} from './category.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof CategoryNameAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof CategoryNotFoundError || error instanceof ParentCategoryNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  if (error instanceof CircularCategoryReferenceError || error instanceof CategoryNotEmptyError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the category module. */
export function registerCategoryIpc(categoryService: CategoryService): void {
  ipcMain.handle(
    CATEGORY_IPC_CHANNELS.INDEX,
    async (_event, payload?: CategoryIndexPayload): Promise<CategoryIndexResponse> => {
      try {
        const categories = await categoryService.index(payload)
        return { success: true, data: categories }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading categories.')
      }
    }
  )

  ipcMain.handle(
    CATEGORY_IPC_CHANNELS.SHOW,
    async (_event, payload: CategoryShowPayload): Promise<CategoryShowResponse> => {
      try {
        const category = await categoryService.show(payload.id)
        return { success: true, data: category }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the category.')
      }
    }
  )

  ipcMain.handle(
    CATEGORY_IPC_CHANNELS.STORE,
    async (_event, payload: StoreCategoryPayload): Promise<StoreCategoryResponse> => {
      try {
        const category = await categoryService.store(payload)
        return { success: true, data: category }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the category.')
      }
    }
  )

  ipcMain.handle(
    CATEGORY_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateCategoryPayload): Promise<UpdateCategoryResponse> => {
      try {
        const category = await categoryService.update(payload)
        return { success: true, data: category }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the category.')
      }
    }
  )

  ipcMain.handle(
    CATEGORY_IPC_CHANNELS.DELETE,
    async (_event, payload: CategoryShowPayload): Promise<CategoryDeleteResponse> => {
      try {
        await categoryService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the category.')
      }
    }
  )
}
