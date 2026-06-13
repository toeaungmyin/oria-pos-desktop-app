import type { IpcResult } from '../ipc/types'

export const PERMISSION_IPC_CHANNELS = {
  INDEX: 'permission:index',
  SHOW: 'permission:show',
  STORE: 'permission:store',
  UPDATE: 'permission:update',
  DELETE: 'permission:delete'
} as const

export type PermissionIpcChannel =
  (typeof PERMISSION_IPC_CHANNELS)[keyof typeof PERMISSION_IPC_CHANNELS]

export type PermissionDTO = {
  id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type StorePermissionPayload = {
  name: string
  description?: string | null
}

export type UpdatePermissionPayload = {
  id: string
  name?: string
  description?: string | null
}

export type PermissionShowPayload = {
  id: string
}

export type PermissionIndexResponse = IpcResult<PermissionDTO[]>
export type PermissionShowResponse = IpcResult<PermissionDTO>
export type StorePermissionResponse = IpcResult<PermissionDTO>
export type UpdatePermissionResponse = IpcResult<PermissionDTO>
export type PermissionDeleteResponse = IpcResult<null>
