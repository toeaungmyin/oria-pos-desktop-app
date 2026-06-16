import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the user module. */
export const USER_IPC_CHANNELS = {
  INDEX: 'user:index',
  SHOW: 'user:show',
  STORE: 'user:store',
  UPDATE: 'user:update',
  DELETE: 'user:delete',
  CHECK_USERNAME: 'user:check-username'
} as const

export type UserIpcChannel = (typeof USER_IPC_CHANNELS)[keyof typeof USER_IPC_CHANNELS]

/** Safe user projection exposed to the presentation layer. */
export type UserDTO = {
  id: string
  name: string
  email: string | null
  username: string
  phone_number: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
  last_login_at: string | null
  roles: string[]
}

/** Payload for creating a user account. */
export type StoreUserPayload = {
  name: string
  email?: string | null
  username: string
  phone_number?: string | null
  password: string
}

/** Payload for updating a user account. */
export type UpdateUserPayload = {
  id: string
  name?: string | null
  email?: string | null
  username?: string
  phone_number?: string | null
  password?: string
}

/** Payload for loading or deleting a single user. */
export type UserShowPayload = {
  id: string
}

/** Payload for checking username availability. */
export type CheckUsernamePayload = {
  username: string
}

/** Payload for listing users. */
export type UserIndexPayload = {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/** Paginated response wrapper for users. */
export type PaginatedUsers = {
  users: UserDTO[]
  total: number
  page: number
  pageSize: number
}

export type UserIndexResponse = IpcResult<PaginatedUsers>
export type UserShowResponse = IpcResult<UserDTO>
export type StoreUserResponse = IpcResult<UserDTO>
export type UpdateUserResponse = IpcResult<UserDTO>
export type UserDeleteResponse = IpcResult<null>
export type CheckUsernameResponse = IpcResult<{ available: boolean }>
