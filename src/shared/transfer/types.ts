import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the transfer module. */
export const TRANSFER_IPC_CHANNELS = {
  INDEX: 'transfer:index',
  SHOW: 'transfer:show',
  STORE: 'transfer:store',
  UPDATE_STATUS: 'transfer:update-status'
} as const

export type TransferIpcChannel = (typeof TRANSFER_IPC_CHANNELS)[keyof typeof TRANSFER_IPC_CHANNELS]

/** projection for transfer items with variant attributes. */
export type StockTransferItemDTO = {
  id: string
  quantity: number
  variant_id: string
  product_name: string
  sku: string
  attribute_summary: string | null
}

/** Safe transfer log projection exposed to presentation layer. */
export type StockTransferDTO = {
  id: string
  transfer_number: string
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
  from_location_id: string
  from_location_name: string
  to_location_id: string
  to_location_name: string
  created_at: string
  updated_at: string
  items: StockTransferItemDTO[]
}

/** Payload for listing transfers. */
export type TransferIndexPayload = {
  search?: string
  from_location_id?: string | null
  to_location_id?: string | null
  status?: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED' | null
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedTransfers = {
  records: StockTransferDTO[]
  total: number
  page: number
  pageSize: number
}

/** Payload for creating a stock transfer. */
export type StoreTransferPayload = {
  from_location_id: string
  to_location_id: string
  items: {
    variant_id: string
    quantity: number
  }[]
}

/** Payload for updating transfer status. */
export type UpdateTransferStatusPayload = {
  id: string
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
}

export type TransferIndexResponse = IpcResult<PaginatedTransfers>
export type TransferShowResponse = IpcResult<StockTransferDTO>
export type StoreTransferResponse = IpcResult<StockTransferDTO>
export type UpdateTransferStatusResponse = IpcResult<StockTransferDTO>
