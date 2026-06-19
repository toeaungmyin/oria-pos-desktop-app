import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the adjustment module. */
export const ADJUSTMENT_IPC_CHANNELS = {
  INDEX: 'adjustment:index'
} as const

export type AdjustmentIpcChannel = (typeof ADJUSTMENT_IPC_CHANNELS)[keyof typeof ADJUSTMENT_IPC_CHANNELS]

/** Safe adjustment log projection exposed to the presentation layer. */
export type StockAdjustmentDTO = {
  id: string
  quantity_change: number
  reason: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS'
  approved_by: string | null
  timestamp: string
  location_id: string
  location_name: string
  variant_id: string
  product_name: string
  sku: string
  attribute_summary: string | null
}

/** Payload for listing adjustments. */
export type AdjustmentIndexPayload = {
  search?: string
  location_id?: string | null
  reason?: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS' | null
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedAdjustments = {
  records: StockAdjustmentDTO[]
  total: number
  page: number
  pageSize: number
}

export type AdjustmentIndexResponse = IpcResult<PaginatedAdjustments>
