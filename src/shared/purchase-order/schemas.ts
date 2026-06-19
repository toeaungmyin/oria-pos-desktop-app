import { z } from 'zod'
import type {
  StorePurchaseOrderPayload,
  ReceivePurchaseOrderItemsPayload
} from './types'

export const purchaseOrderIdSchema = z.object({
  id: z.uuid('Purchase Order ID must be a valid UUID.')
})

export const storePurchaseOrderSchema = z.object({
  supplier_id: z.uuid('Supplier ID must be a valid UUID.'),
  order_number: z.string().trim().min(3, 'Order number must be at least 3 characters.').max(50, 'Order number must not exceed 50 characters.').optional(),
  expected_date: z.string().nullable().optional(),
  items: z
    .array(
      z.object({
        variant_id: z.uuid('Variant ID must be a valid UUID.'),
        quantity_ordered: z.number().positive('Quantity must be greater than 0.'),
        unit_cost: z.number().int('Unit cost must be an integer (in cents).').min(0, 'Unit cost cannot be negative.')
      })
    )
    .min(1, 'Purchase order must contain at least one item.')
})

export const updatePurchaseOrderStatusSchema = z.object({
  id: z.uuid('Purchase Order ID must be a valid UUID.'),
  status: z.enum(['PENDING', 'ORDERED', 'CANCELLED'])
})

export const receivePurchaseOrderItemsSchema = z.object({
  id: z.uuid('Purchase Order ID must be a valid UUID.'),
  location_id: z.uuid('Location ID must be a valid UUID.'),
  items: z
    .array(
      z.object({
        variant_id: z.uuid('Variant ID must be a valid UUID.'),
        quantity_received: z.number().positive('Quantity received must be greater than 0.')
      })
    )
    .min(1, 'Must receive at least one item.')
})

export const purchaseOrderIndexSchema = z.object({
  search: z.string().trim().optional(),
  supplier_id: z.string().uuid().nullable().optional(),
  status: z.enum(['PENDING', 'ORDERED', 'PARTIAL', 'RECEIVED', 'CANCELLED']).nullable().optional(),
  page: z.number().min(1).optional(),
  pageSize: z.number().min(1).max(100).optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
})

// ─── Client-side form schemas ─────────────────────────────────────────────────

export const purchaseOrderFormItemSchema = z.object({
  variant_id: z.string().uuid('Please select a valid product variant.'),
  quantity_ordered: z.number().positive('Quantity must be greater than 0.'),
  unit_cost: z.number().min(0, 'Unit cost cannot be negative.') // Decimal in UI
})

export const purchaseOrderFormSchema = z.object({
  supplier_id: z.string().uuid('Please select a valid supplier.'),
  order_number: z.string().trim().default(''),
  expected_date: z.string().default(''),
  items: z.array(purchaseOrderFormItemSchema).min(1, 'Please add at least one product.')
})

export type PurchaseOrderFormValues = z.input<typeof purchaseOrderFormSchema>

// ─── Payload mappers ──────────────────────────────────────────────────────────

export function mapPurchaseOrderFormToStorePayload(
  values: PurchaseOrderFormValues
): StorePurchaseOrderPayload {
  return {
    supplier_id: values.supplier_id,
    order_number: values.order_number ? values.order_number.trim() : undefined,
    expected_date: values.expected_date || null,
    items: (values.items || []).map((item) => ({
      variant_id: item.variant_id,
      quantity_ordered: Number(item.quantity_ordered),
      unit_cost: Math.round(Number(item.unit_cost) * 100) // Convert decimal to cents integer
    }))
  }
}

// ─── Client-side stock reception form schema ─────────────────────────────

export const purchaseOrderReceiveFormItemSchema = z.object({
  variant_id: z.string().uuid(),
  product_name: z.string(),
  sku: z.string(),
  quantity_ordered: z.number(),
  quantity_previously_received: z.number(),
  quantity_received: z.number().min(0, 'Cannot receive negative quantity.')
})

export const purchaseOrderReceiveFormSchema = z.object({
  location_id: z.string().uuid('Please select a receiving location.'),
  items: z.array(purchaseOrderReceiveFormItemSchema)
})

export type PurchaseOrderReceiveFormValues = z.input<typeof purchaseOrderReceiveFormSchema>

export function mapReceiveFormToPayload(
  id: string,
  values: PurchaseOrderReceiveFormValues
): ReceivePurchaseOrderItemsPayload {
  return {
    id,
    location_id: values.location_id,
    items: (values.items || [])
      .filter((item) => Number(item.quantity_received) > 0)
      .map((item) => ({
        variant_id: item.variant_id,
        quantity_received: Number(item.quantity_received)
      }))
  }
}
