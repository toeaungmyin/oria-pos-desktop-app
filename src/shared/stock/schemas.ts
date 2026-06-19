import { z } from 'zod'

export const adjustStockSchema = z.object({
  variant_id: z.uuid('Variant ID must be a valid UUID.'),
  location_id: z.uuid('Location ID must be a valid UUID.'),
  quantity_change: z.number().refine((val) => val !== 0, 'Quantity change cannot be 0.'),
  reason: z.enum(['COUNT_DISCREPANCY', 'SPOILAGE', 'THEFT', 'LOSS'], {
    message: 'Invalid reason code.'
  }),
  approved_by: z.string().trim().max(100).nullable().optional()
})

export const updateReorderLevelSchema = z.object({
  variant_id: z.uuid('Variant ID must be a valid UUID.'),
  location_id: z.uuid('Location ID must be a valid UUID.'),
  reorder_level: z.number().min(0, 'Reorder level must be at least 0.')
})
