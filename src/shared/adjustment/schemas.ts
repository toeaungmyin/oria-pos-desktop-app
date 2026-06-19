import { z } from 'zod'

export const adjustmentIndexSchema = z.object({
  search: z.string().trim().optional(),
  location_id: z.string().uuid().nullable().optional(),
  reason: z.enum(['COUNT_DISCREPANCY', 'SPOILAGE', 'THEFT', 'LOSS']).nullable().optional(),
  page: z.number().min(1).optional(),
  pageSize: z.number().min(1).max(100).optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
})
