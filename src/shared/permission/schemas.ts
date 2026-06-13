import { z } from 'zod'

import type { StorePermissionPayload } from './types'

export const permissionIdSchema = z.object({
  id: z.uuid('Permission id must be a valid UUID.')
})

export const permissionNameFieldSchema = z
  .string()
  .trim()
  .min(3, 'Permission name must be at least 3 characters.')
  .max(64, 'Permission name must be at most 64 characters.')
  .regex(
    /^[a-z][a-z0-9._-]*(\.[a-z][a-z0-9._-]*)+$/,
    'Permission name must use dot notation, e.g. user.create.'
  )

export const storePermissionSchema = z.object({
  name: permissionNameFieldSchema,
  description: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null))
})

export const updatePermissionSchema = z
  .object({
    id: z.uuid('Permission id must be a valid UUID.'),
    name: permissionNameFieldSchema.optional(),
    description: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((value) =>
        value === undefined ? undefined : value && value.length > 0 ? value : null
      )
  })
  .refine((value) => value.name !== undefined || value.description !== undefined, {
    message: 'At least one field must be provided to update a permission.'
  })

export const createPermissionFormSchema = z.object({
  name: permissionNameFieldSchema,
  description: z.string().trim()
})

export type StorePermissionSchema = z.infer<typeof storePermissionSchema>
export type UpdatePermissionSchema = z.infer<typeof updatePermissionSchema>
export type PermissionIdSchema = z.infer<typeof permissionIdSchema>
export type CreatePermissionFormValues = z.infer<typeof createPermissionFormSchema>

export function mapCreatePermissionFormToStorePayload(
  values: CreatePermissionFormValues
): StorePermissionPayload {
  return {
    name: values.name.trim(),
    description: values.description.trim() ? values.description.trim() : null
  }
}
