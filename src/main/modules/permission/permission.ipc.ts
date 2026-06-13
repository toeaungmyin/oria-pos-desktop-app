import { ipcMain } from 'electron'

import {
  PERMISSION_IPC_CHANNELS,
  type PermissionDeleteResponse,
  type PermissionIndexResponse,
  type PermissionShowPayload,
  type PermissionShowResponse,
  type StorePermissionPayload,
  type StorePermissionResponse,
  type UpdatePermissionPayload,
  type UpdatePermissionResponse
} from '@shared/permission/types'
import {
  PermissionNameExistsError,
  PermissionNotFoundError,
  PermissionService,
  ValidationError
} from './permission.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof PermissionNameExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof PermissionNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the permission module. */
export function registerPermissionIpc(permissionService: PermissionService): void {
  ipcMain.handle(PERMISSION_IPC_CHANNELS.INDEX, async (): Promise<PermissionIndexResponse> => {
    try {
      const permissions = await permissionService.index()
      return { success: true, data: permissions }
    } catch (error) {
      return toFailure(error, 'An unexpected error occurred while loading permissions.')
    }
  })

  ipcMain.handle(
    PERMISSION_IPC_CHANNELS.SHOW,
    async (_event, payload: PermissionShowPayload): Promise<PermissionShowResponse> => {
      try {
        const permission = await permissionService.show(payload.id)
        return { success: true, data: permission }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the permission.')
      }
    }
  )

  ipcMain.handle(
    PERMISSION_IPC_CHANNELS.STORE,
    async (_event, payload: StorePermissionPayload): Promise<StorePermissionResponse> => {
      try {
        const permission = await permissionService.store(payload)
        return { success: true, data: permission }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the permission.')
      }
    }
  )

  ipcMain.handle(
    PERMISSION_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdatePermissionPayload): Promise<UpdatePermissionResponse> => {
      try {
        const permission = await permissionService.update(payload)
        return { success: true, data: permission }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the permission.')
      }
    }
  )

  ipcMain.handle(
    PERMISSION_IPC_CHANNELS.DELETE,
    async (_event, payload: PermissionShowPayload): Promise<PermissionDeleteResponse> => {
      try {
        await permissionService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the permission.')
      }
    }
  )
}
