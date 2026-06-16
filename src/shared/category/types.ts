import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the category module. */
export const CATEGORY_IPC_CHANNELS = {
  INDEX: 'category:index',
  SHOW: 'category:show',
  STORE: 'category:store',
  UPDATE: 'category:update',
  DELETE: 'category:delete'
} as const

export type CategoryIpcChannel = (typeof CATEGORY_IPC_CHANNELS)[keyof typeof CATEGORY_IPC_CHANNELS]

/** Safe category projection exposed to the presentation layer. */
export type CategoryDTO = {
  id: string
  name: string
  parent_id: string | null
  parent_name: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Payload for creating a category. */
export type StoreCategoryPayload = {
  name: string
  parent_id?: string | null
}

/** Payload for updating a category. */
export type UpdateCategoryPayload = {
  id: string
  name?: string
  parent_id?: string | null
}

/** Payload for loading or deleting a single category. */
export type CategoryShowPayload = {
  id: string
}

/** Payload for listing categories. */
export type CategoryIndexPayload = {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedCategories = {
  categories: CategoryDTO[]
  total: number
  page: number
  pageSize: number
}

export type CategoryIndexResponse = IpcResult<PaginatedCategories>
export type CategoryShowResponse = IpcResult<CategoryDTO>
export type StoreCategoryResponse = IpcResult<CategoryDTO>
export type UpdateCategoryResponse = IpcResult<CategoryDTO>
export type CategoryDeleteResponse = IpcResult<null>
