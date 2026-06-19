import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the supplier module. */
export const SUPPLIER_IPC_CHANNELS = {
  INDEX: 'supplier:index',
  SHOW: 'supplier:show',
  STORE: 'supplier:store',
  UPDATE: 'supplier:update',
  DELETE: 'supplier:delete'
} as const

export type SupplierIpcChannel = (typeof SUPPLIER_IPC_CHANNELS)[keyof typeof SUPPLIER_IPC_CHANNELS]

/** Safe supplier projection exposed to presentation layer. */
export type SupplierDTO = {
  id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  payment_terms: string | null
  lead_time_days: number | null
  created_at: string
}

/** Payload for listing suppliers. */
export type SupplierIndexPayload = {
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedSuppliers = {
  suppliers: SupplierDTO[]
  total: number
  page: number
  pageSize: number
}

/** Payload for creating a supplier. */
export type StoreSupplierPayload = {
  name: string
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  payment_terms?: string | null
  lead_time_days?: number | null
}

/** Payload for updating a supplier. */
export type UpdateSupplierPayload = {
  id: string
  name?: string
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  payment_terms?: string | null
  lead_time_days?: number | null
}

/** Payload for showing or deleting a supplier. */
export type SupplierShowPayload = {
  id: string
}

export type SupplierIndexResponse = IpcResult<PaginatedSuppliers>
export type SupplierShowResponse = IpcResult<SupplierDTO>
export type StoreSupplierResponse = IpcResult<SupplierDTO>
export type UpdateSupplierResponse = IpcResult<SupplierDTO>
export type SupplierDeleteResponse = IpcResult<null>
