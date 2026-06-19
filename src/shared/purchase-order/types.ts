import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the purchase order module. */
export const PURCHASE_ORDER_IPC_CHANNELS = {
  INDEX: 'po:index',
  SHOW: 'po:show',
  STORE: 'po:store',
  UPDATE_STATUS: 'po:update-status',
  RECEIVE_ITEMS: 'po:receive-items',
  DELETE: 'po:delete'
} as const

export type PurchaseOrderIpcChannel =
  (typeof PURCHASE_ORDER_IPC_CHANNELS)[keyof typeof PURCHASE_ORDER_IPC_CHANNELS]

/** Projection for purchase order items with product/variant details. */
export type PurchaseOrderItemDTO = {
  id: string
  quantity_ordered: number
  quantity_received: number
  unit_cost: number // Stored as cents
  total_cost: number // Stored as cents
  variant_id: string
  product_name: string
  sku: string
  attribute_summary: string | null
}

/** Safe purchase order projection exposed to presentation layer. */
export type PurchaseOrderDTO = {
  id: string
  order_number: string
  order_date: string
  expected_date: string | null
  status: 'PENDING' | 'ORDERED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED'
  total_cost: number // Stored as cents
  supplier_id: string
  supplier_name: string
  created_at: string
  updated_at: string
  items: PurchaseOrderItemDTO[]
}

/** Payload for listing purchase orders. */
export type PurchaseOrderIndexPayload = {
  search?: string
  supplier_id?: string | null
  status?: 'PENDING' | 'ORDERED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED' | null
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedPurchaseOrders = {
  records: PurchaseOrderDTO[]
  total: number
  page: number
  pageSize: number
}

/** Payload for creating a purchase order. */
export type StorePurchaseOrderPayload = {
  supplier_id: string
  order_number?: string // Optional: auto-generated if missing
  expected_date?: string | null
  items: {
    variant_id: string
    quantity_ordered: number
    unit_cost: number // In cents
  }[]
}

/** Payload for updating purchase order status. */
export type UpdatePurchaseOrderStatusPayload = {
  id: string
  status: 'PENDING' | 'ORDERED' | 'CANCELLED'
}

/** Payload for receiving purchase order items. */
export type ReceivePurchaseOrderItemsPayload = {
  id: string
  location_id: string
  items: {
    variant_id: string
    quantity_received: number // Quantity received in this transaction batch
  }[]
}

export type PurchaseOrderShowPayload = {
  id: string
}

export type PurchaseOrderIndexResponse = IpcResult<PaginatedPurchaseOrders>
export type PurchaseOrderShowResponse = IpcResult<PurchaseOrderDTO>
export type StorePurchaseOrderResponse = IpcResult<PurchaseOrderDTO>
export type UpdatePurchaseOrderStatusResponse = IpcResult<PurchaseOrderDTO>
export type ReceivePurchaseOrderItemsResponse = IpcResult<PurchaseOrderDTO>
export type PurchaseOrderDeleteResponse = IpcResult<null>
