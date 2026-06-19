import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the location module. */
export const LOCATION_IPC_CHANNELS = {
  INDEX: 'location:index',
  SHOW: 'location:show',
  STORE: 'location:store',
  UPDATE: 'location:update',
  DELETE: 'location:delete'
} as const

export type LocationIpcChannel = (typeof LOCATION_IPC_CHANNELS)[keyof typeof LOCATION_IPC_CHANNELS]

/** Safe location projection exposed to the presentation layer. */
export type LocationDTO = {
  id: string
  name: string
  address: string | null
  is_warehouse: boolean
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Payload for creating a location. */
export type StoreLocationPayload = {
  name: string
  address?: string | null
  is_warehouse: boolean
}

/** Payload for updating a location. */
export type UpdateLocationPayload = {
  id: string
  name?: string
  address?: string | null
  is_warehouse?: boolean
}

/** Payload for loading or deleting a single location. */
export type LocationShowPayload = {
  id: string
}

/** Payload for listing locations. */
export type LocationIndexPayload = {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedLocations = {
  locations: LocationDTO[]
  total: number
  page: number
  pageSize: number
}

export type LocationIndexResponse = IpcResult<PaginatedLocations>
export type LocationShowResponse = IpcResult<LocationDTO>
export type StoreLocationResponse = IpcResult<LocationDTO>
export type UpdateLocationResponse = IpcResult<LocationDTO>
export type LocationDeleteResponse = IpcResult<null>
