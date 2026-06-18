import { z } from 'zod'
import type { StoreCategoryPayload, UpdateCategoryPayload } from './types'

export const categoryIdSchema = z.object({
  id: z.uuid('Category ID must be a valid UUID.')
})

export const categoryNameFieldSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .max(100, 'Name must be at most 100 characters.')

export const optionalParentIdFieldSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || z.string().uuid().safeParse(value).success,
    'Parent Category ID must be a valid UUID.'
  )
  .transform((value) => (value === '' ? null : value))

export const storeCategorySchema = z.object({
  name: categoryNameFieldSchema,
  parent_id: z
    .preprocess((value) => (value == null ? '' : value), optionalParentIdFieldSchema)
    .nullable()
})

export const updateCategorySchema = z.object({
  id: z.uuid('Category ID must be a valid UUID.'),
  name: categoryNameFieldSchema.optional(),
  parent_id: z
    .preprocess((value) => (value == null ? '' : value), optionalParentIdFieldSchema)
    .nullable()
    .optional()
})

/** Client-side form schemas. */
export const categoryFormSchema = z.object({
  name: categoryNameFieldSchema,
  parent_id: z.string().trim() // Handles dropdown select (empty string = none)
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>

export function mapCategoryFormToStorePayload(values: CategoryFormValues): StoreCategoryPayload {
  return {
    name: values.name.trim(),
    parent_id:
      values.parent_id.trim() && values.parent_id !== 'none' ? values.parent_id.trim() : null
  }
}

export function mapCategoryFormToUpdatePayload(
  id: string,
  values: CategoryFormValues
): UpdateCategoryPayload {
  return {
    id,
    name: values.name.trim(),
    parent_id:
      values.parent_id.trim() && values.parent_id !== 'none' ? values.parent_id.trim() : null
  }
}
