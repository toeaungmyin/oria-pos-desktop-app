import { ipcMain } from 'electron'

import {
  USER_IPC_CHANNELS,
  type CheckUsernamePayload,
  type CheckUsernameResponse,
  type StoreUserPayload,
  type StoreUserResponse,
  type UpdateUserPayload,
  type UpdateUserResponse,
  type UserDeleteResponse,
  type UserIndexPayload,
  type UserIndexResponse,
  type UserShowPayload,
  type UserShowResponse
} from '@shared/user/types'
import {
  EmailAlreadyExistsError,
  PhoneAlreadyExistsError,
  UserNotFoundError,
  UserService,
  UsernameAlreadyExistsError,
  ValidationError
} from './user.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof EmailAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'EMAIL_EXISTS' as const }
  }

  if (error instanceof UsernameAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'USERNAME_EXISTS' as const }
  }

  if (error instanceof PhoneAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'PHONE_EXISTS' as const }
  }

  if (error instanceof UserNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the user module. */
export function registerUserIpc(userService: UserService): void {
  ipcMain.handle(
    USER_IPC_CHANNELS.INDEX,
    async (_event, payload?: UserIndexPayload): Promise<UserIndexResponse> => {
      try {
        const users = await userService.index(payload)
        return { success: true, data: users }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading users.')
      }
    }
  )

  ipcMain.handle(
    USER_IPC_CHANNELS.SHOW,
    async (_event, payload: UserShowPayload): Promise<UserShowResponse> => {
      try {
        const user = await userService.show(payload.id)
        return { success: true, data: user }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the user.')
      }
    }
  )

  ipcMain.handle(
    USER_IPC_CHANNELS.STORE,
    async (_event, payload: StoreUserPayload): Promise<StoreUserResponse> => {
      try {
        const user = await userService.store(payload)
        return { success: true, data: user }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the user.')
      }
    }
  )

  ipcMain.handle(
    USER_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateUserPayload): Promise<UpdateUserResponse> => {
      try {
        const user = await userService.update(payload)
        return { success: true, data: user }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the user.')
      }
    }
  )

  ipcMain.handle(
    USER_IPC_CHANNELS.DELETE,
    async (_event, payload: UserShowPayload): Promise<UserDeleteResponse> => {
      try {
        await userService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the user.')
      }
    }
  )

  ipcMain.handle(
    USER_IPC_CHANNELS.CHECK_USERNAME,
    async (_event, payload: CheckUsernamePayload): Promise<CheckUsernameResponse> => {
      try {
        const result = await userService.checkUsername(payload)
        return { success: true, data: result }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while checking the username.')
      }
    }
  )
}
