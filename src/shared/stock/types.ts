import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the stock module. */
export const STOCK_IPC_CHANNELS = {
  GET_LEVELS: 'stock:get-levels',
  ADJUST: 'stock:adjust',
  UPDATE_REORDER_LEVEL: 'stock:update-reorder-level'
} as const

export type StockIpcChannel = (typeof STOCK_IPC_CHANNELS)[keyof typeof STOCK_IPC_CHANNELS]

/** projection exposed to UI including Product Variant detail mappings. */
export type StockItemDTO = {
  variant_id: string
  location_id: string
  quantity_on_hand: number
  reorder_level: number
  reserved_stock: number
  product_name: string
  sku: string
  attribute_summary: string | null
  created_at: string | null
  updated_at: string | null
}

/** Payload for getting stock levels for a specific location. */
export type GetStockLevelsPayload = {
  location_id: string
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedStockLevels = {
  records: StockItemDTO[]
  total: number
  page: number
  pageSize: number
}

/** Payload for adjusting stock levels. */
export type AdjustStockPayload = {
  variant_id: string
  location_id: string
  quantity_change: number // positive to add, negative to subtract
  reason: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS'
  approved_by?: string | null
}

/** Payload for updating reorder level. */
export type UpdateReorderLevelPayload = {
  variant_id: string
  location_id: string
  reorder_level: number
}

export type GetStockLevelsResponse = IpcResult<PaginatedStockLevels>
export type AdjustStockResponse = IpcResult<StockItemDTO>
export type UpdateReorderLevelResponse = IpcResult<StockItemDTO>
