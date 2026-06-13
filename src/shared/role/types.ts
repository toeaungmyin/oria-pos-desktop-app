import type { IpcResult } from '../ipc/types'

export const ROLE_IPC_CHANNELS = {
  INDEX: 'role:index',
  SHOW: 'role:show',
  STORE: 'role:store',
  UPDATE: 'role:update',
  DELETE: 'role:delete'
} as const

export type RoleIpcChannel = (typeof ROLE_IPC_CHANNELS)[keyof typeof ROLE_IPC_CHANNELS]

export type RolePermissionSummary = {
  id: string
  name: string
}

export type RoleDTO = {
  id: string
  name: string
  description: string | null
  permission_ids: string[]
  permissions: RolePermissionSummary[]
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type StoreRolePayload = {
  name: string
  description?: string | null
  permission_ids?: string[]
}

export type UpdateRolePayload = {
  id: string
  name?: string
  description?: string | null
  permission_ids?: string[]
}

export type RoleShowPayload = {
  id: string
}

export type RoleIndexResponse = IpcResult<RoleDTO[]>
export type RoleShowResponse = IpcResult<RoleDTO>
export type StoreRoleResponse = IpcResult<RoleDTO>
export type UpdateRoleResponse = IpcResult<RoleDTO>
export type RoleDeleteResponse = IpcResult<null>
