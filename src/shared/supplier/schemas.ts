import { z } from 'zod'
import type { StoreSupplierPayload, UpdateSupplierPayload } from './types'

export const storeSupplierSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name must not exceed 100 characters.'),
  contact_name: z.string().trim().max(100, 'Contact name must not exceed 100 characters.').nullable().optional(),
  email: z
    .string()
    .trim()
    .email('Invalid email address format.')
    .or(z.literal(''))
    .nullable()
    .optional(),
  phone: z.string().trim().max(50, 'Phone must not exceed 50 characters.').nullable().optional(),
  address: z.string().trim().max(200, 'Address must not exceed 200 characters.').nullable().optional(),
  payment_terms: z.string().trim().max(50, 'Payment terms must not exceed 50 characters.').nullable().optional(),
  lead_time_days: z
    .preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
      z.number().int().min(0, 'Lead time must be at least 0 days.').optional()
    )
    .nullable()
    .optional()
})

export const updateSupplierSchema = storeSupplierSchema.extend({
  id: z.uuid('Supplier ID must be a valid UUID.')
})

export const supplierIndexSchema = z.object({
  search: z.string().trim().optional(),
  page: z.number().min(1).optional(),
  pageSize: z.number().min(1).max(100).optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
})

/** Client-side form schemas. */
export const supplierFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name must not exceed 100 characters.'),
  contact_name: z.string().trim().max(100, 'Contact name must not exceed 100 characters.').default(''),
  email: z
    .string()
    .trim()
    .email('Invalid email address format.')
    .or(z.literal(''))
    .default(''),
  phone: z.string().trim().max(50, 'Phone must not exceed 50 characters.').default(''),
  address: z.string().trim().max(200, 'Address must not exceed 200 characters.').default(''),
  payment_terms: z.string().trim().max(50, 'Payment terms must not exceed 50 characters.').default(''),
  lead_time_days: z
    .preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
      z.number().int().min(0, 'Lead time must be at least 0 days.').optional()
    )
    .nullable()
    .optional()
})

export type SupplierFormValues = z.input<typeof supplierFormSchema>

export function mapSupplierFormToStorePayload(values: SupplierFormValues): StoreSupplierPayload {
  return {
    name: values.name.trim(),
    contact_name: values.contact_name ? values.contact_name.trim() : null,
    email: values.email ? values.email.trim() : null,
    phone: values.phone ? values.phone.trim() : null,
    address: values.address ? values.address.trim() : null,
    payment_terms: values.payment_terms ? values.payment_terms.trim() : null,
    lead_time_days: typeof values.lead_time_days === 'number' ? values.lead_time_days : null
  }
}

export function mapSupplierFormToUpdatePayload(
  id: string,
  values: SupplierFormValues
): UpdateSupplierPayload {
  return {
    id,
    name: values.name.trim(),
    contact_name: values.contact_name ? values.contact_name.trim() : null,
    email: values.email ? values.email.trim() : null,
    phone: values.phone ? values.phone.trim() : null,
    address: values.address ? values.address.trim() : null,
    payment_terms: values.payment_terms ? values.payment_terms.trim() : null,
    lead_time_days: typeof values.lead_time_days === 'number' ? values.lead_time_days : null
  }
}
