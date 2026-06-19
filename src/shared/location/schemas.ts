import { z } from 'zod'
import type { StoreLocationPayload, UpdateLocationPayload } from './types'

export const locationIdSchema = z.object({
  id: z.uuid('Location ID must be a valid UUID.')
})

export const locationNameFieldSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .max(100, 'Name must be at most 100 characters.')

export const locationAddressFieldSchema = z
  .string()
  .trim()
  .max(255, 'Address must be at most 255 characters.')
  .nullable()
  .optional()

export const storeLocationSchema = z.object({
  name: locationNameFieldSchema,
  address: locationAddressFieldSchema,
  is_warehouse: z.boolean().default(false)
})

export const updateLocationSchema = z.object({
  id: z.uuid('Location ID must be a valid UUID.'),
  name: locationNameFieldSchema.optional(),
  address: locationAddressFieldSchema,
  is_warehouse: z.boolean().optional()
})

/** Client-side form schemas. */
export const locationFormSchema = z.object({
  name: locationNameFieldSchema,
  address: z.string().trim().default(''),
  is_warehouse: z.boolean().default(false)
})

export type LocationFormValues = z.infer<typeof locationFormSchema>

export function mapLocationFormToStorePayload(values: LocationFormValues): StoreLocationPayload {
  return {
    name: values.name.trim(),
    address: values.address.trim() || null,
    is_warehouse: values.is_warehouse
  }
}

export function mapLocationFormToUpdatePayload(
  id: string,
  values: LocationFormValues
): UpdateLocationPayload {
  return {
    id,
    name: values.name.trim(),
    address: values.address.trim() || null,
    is_warehouse: values.is_warehouse
  }
}
