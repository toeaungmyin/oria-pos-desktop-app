import { ipcMain } from 'electron'

import {
  ROLE_IPC_CHANNELS,
  type RoleDeleteResponse,
  type RoleIndexResponse,
  type RoleShowPayload,
  type RoleShowResponse,
  type StoreRolePayload,
  type StoreRoleResponse,
  type UpdateRolePayload,
  type UpdateRoleResponse
} from '@shared/role/types'
import {
  RoleNameExistsError,
  RoleNotFoundError,
  RoleService,
  ValidationError
} from './role.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof RoleNameExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof RoleNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the role module. */
export function registerRoleIpc(roleService: RoleService): void {
  ipcMain.handle(ROLE_IPC_CHANNELS.INDEX, async (): Promise<RoleIndexResponse> => {
    try {
      const roles = await roleService.index()
      return { success: true, data: roles }
    } catch (error) {
      return toFailure(error, 'An unexpected error occurred while loading roles.')
    }
  })

  ipcMain.handle(
    ROLE_IPC_CHANNELS.SHOW,
    async (_event, payload: RoleShowPayload): Promise<RoleShowResponse> => {
      try {
        const role = await roleService.show(payload.id)
        return { success: true, data: role }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the role.')
      }
    }
  )

  ipcMain.handle(
    ROLE_IPC_CHANNELS.STORE,
    async (_event, payload: StoreRolePayload): Promise<StoreRoleResponse> => {
      try {
        const role = await roleService.store(payload)
        return { success: true, data: role }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the role.')
      }
    }
  )

  ipcMain.handle(
    ROLE_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateRolePayload): Promise<UpdateRoleResponse> => {
      try {
        const role = await roleService.update(payload)
        return { success: true, data: role }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the role.')
      }
    }
  )

  ipcMain.handle(
    ROLE_IPC_CHANNELS.DELETE,
    async (_event, payload: RoleShowPayload): Promise<RoleDeleteResponse> => {
      try {
        await roleService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the role.')
      }
    }
  )
}
