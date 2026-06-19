import { ipcMain } from 'electron'
import {
  LOCATION_IPC_CHANNELS,
  type LocationShowPayload,
  type LocationShowResponse,
  type StoreLocationPayload,
  type StoreLocationResponse,
  type UpdateLocationPayload,
  type UpdateLocationResponse,
  type LocationDeleteResponse,
  type LocationIndexPayload,
  type LocationIndexResponse
} from '@shared/location/types'
import {
  LocationService,
  LocationNotFoundError,
  LocationNameAlreadyExistsError,
  LocationNotEmptyError,
  ValidationError
} from './location.service'

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  if (error instanceof LocationNameAlreadyExistsError) {
    return { success: false as const, error: error.message, code: 'NAME_EXISTS' as const }
  }

  if (error instanceof LocationNotFoundError) {
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }
  }

  if (error instanceof LocationNotEmptyError) {
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

/** Registers IPC transport handlers for the location module. */
export function registerLocationIpc(locationService: LocationService): void {
  ipcMain.handle(
    LOCATION_IPC_CHANNELS.INDEX,
    async (_event, payload?: LocationIndexPayload): Promise<LocationIndexResponse> => {
      try {
        const locations = await locationService.index(payload)
        return { success: true, data: locations }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading locations.')
      }
    }
  )

  ipcMain.handle(
    LOCATION_IPC_CHANNELS.SHOW,
    async (_event, payload: LocationShowPayload): Promise<LocationShowResponse> => {
      try {
        const location = await locationService.show(payload.id)
        return { success: true, data: location }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while loading the location.')
      }
    }
  )

  ipcMain.handle(
    LOCATION_IPC_CHANNELS.STORE,
    async (_event, payload: StoreLocationPayload): Promise<StoreLocationResponse> => {
      try {
        const location = await locationService.store(payload)
        return { success: true, data: location }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the location.')
      }
    }
  )

  ipcMain.handle(
    LOCATION_IPC_CHANNELS.UPDATE,
    async (_event, payload: UpdateLocationPayload): Promise<UpdateLocationResponse> => {
      try {
        const location = await locationService.update(payload)
        return { success: true, data: location }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while updating the location.')
      }
    }
  )

  ipcMain.handle(
    LOCATION_IPC_CHANNELS.DELETE,
    async (_event, payload: LocationShowPayload): Promise<LocationDeleteResponse> => {
      try {
        await locationService.delete(payload.id)
        return { success: true, data: null }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while deleting the location.')
      }
    }
  )
}
