import type { IpcResult } from '../ipc/types'

/** IPC channel identifiers for the product module. */
export const PRODUCT_IPC_CHANNELS = {
  INDEX: 'product:index',
  SHOW: 'product:show',
  STORE: 'product:store',
  UPDATE: 'product:update',
  DELETE: 'product:delete'
} as const

export type ProductIpcChannel = (typeof PRODUCT_IPC_CHANNELS)[keyof typeof PRODUCT_IPC_CHANNELS]

/** A product-scoped attribute key (e.g., "Size" on T-Shirt). */
export type ProductAttributeKeyDTO = {
  id: string
  name: string
  position: number
  product_id: string
  created_at: string
  updated_at: string
}

/** A free-text attribute value for a specific variant and key (e.g., variant has Size="XL"). */
export type ProductVariantAttributeValueDTO = {
  id: string
  value: string
  variant_id: string
  attribute_key_id: string
  key_name: string
  created_at: string
  updated_at: string
}

/** Safe variant projection exposed to the presentation layer. */
export type ProductVariantDTO = {
  id: string
  product_id: string
  sku: string
  selling_price: number // in cents
  cost_price: number // in cents
  created_at: string
  updated_at: string
  deleted_at: string | null
  attribute_values: ProductVariantAttributeValueDTO[]
}

/** Safe product projection exposed to the presentation layer. */
export type ProductDTO = {
  id: string
  name: string
  description: string | null
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT'
  tax_rate: number
  unit_of_measure: string
  category_id: string
  category_name: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
  variants: ProductVariantDTO[]
  attribute_keys: ProductAttributeKeyDTO[]
}

/** Attribute value to assign when storing/updating a variant. */
export type VariantAttributeValuePayload = {
  key_id: string
  value: string
}

/** Payload for storing a product variant. */
export type StoreProductVariantPayload = {
  sku: string
  selling_price: number // in cents
  cost_price: number // in cents
  attribute_values: VariantAttributeValuePayload[]
}

/** Payload for creating a product. */
export type StoreProductPayload = {
  name: string
  description?: string | null
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT'
  tax_rate?: number
  unit_of_measure: string
  category_id: string
  attribute_keys: { name: string; position: number }[]
  variants: StoreProductVariantPayload[]
}

/** Payload for updating a product variant. */
export type UpdateProductVariantPayload = {
  id?: string // Optional: if provided, update existing; if not, create new
  sku: string
  selling_price: number // in cents
  cost_price: number // in cents
  attribute_values: VariantAttributeValuePayload[]
}

/** Payload for updating a product. */
export type UpdateProductPayload = {
  id: string
  name?: string
  description?: string | null
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT'
  tax_rate?: number
  unit_of_measure?: string
  category_id?: string
  attribute_keys?: { id?: string; name: string; position: number }[]
  variants?: UpdateProductVariantPayload[]
}

/** Payload for loading or deleting a single product. */
export type ProductShowPayload = {
  id: string
}

/** Payload for listing products. */
export type ProductIndexPayload = {
  search?: string
  category_id?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export type PaginatedProducts = {
  products: ProductDTO[]
  total: number
  page: number
  pageSize: number
}

export type ProductIndexResponse = IpcResult<PaginatedProducts>
export type ProductShowResponse = IpcResult<ProductDTO>
export type StoreProductResponse = IpcResult<ProductDTO>
export type UpdateProductResponse = IpcResult<ProductDTO>
export type ProductDeleteResponse = IpcResult<null>
