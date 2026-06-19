import { z } from 'zod'

export const transferItemSchema = z.object({
  variant_id: z.uuid('Variant ID must be a valid UUID.'),
  quantity: z.number().gt(0, 'Quantity must be greater than 0.')
})

export const storeTransferSchema = z.object({
  from_location_id: z.uuid('Origin Location ID must be a valid UUID.'),
  to_location_id: z.uuid('Destination Location ID must be a valid UUID.'),
  items: z.array(transferItemSchema).min(1, 'At least one item must be included in the transfer.')
}).refine(
  (data) => data.from_location_id !== data.to_location_id,
  {
    message: 'Origin and destination locations must be different.',
    path: ['to_location_id']
  }
)

export const updateTransferStatusSchema = z.object({
  id: z.uuid('Transfer ID must be a valid UUID.'),
  status: z.enum(['PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED'])
})

export const transferIndexSchema = z.object({
  search: z.string().trim().optional(),
  from_location_id: z.string().uuid().nullable().optional(),
  to_location_id: z.string().uuid().nullable().optional(),
  status: z.enum(['PENDING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED']).nullable().optional(),
  page: z.number().min(1).optional(),
  pageSize: z.number().min(1).max(100).optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
})
