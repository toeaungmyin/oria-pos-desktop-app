import { z } from 'zod'

import type { StoreRolePayload } from './types'

export const roleIdSchema = z.object({
  id: z.uuid('Role id must be a valid UUID.')
})

export const roleNameFieldSchema = z
  .string()
  .trim()
  .min(2, 'Role name must be at least 2 characters.')
  .max(32, 'Role name must be at most 32 characters.')
  .regex(
    /^[a-z][a-z0-9._-]*$/,
    'Role name must start with a letter and use lowercase letters, numbers, dots, dashes, or underscores.'
  )

export const rolePermissionIdsSchema = z.array(z.uuid('Permission id must be a valid UUID.'))

export const storeRoleSchema = z.object({
  name: roleNameFieldSchema,
  description: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null)),
  permission_ids: rolePermissionIdsSchema.optional().default([])
})

export const updateRoleSchema = z
  .object({
    id: z.uuid('Role id must be a valid UUID.'),
    name: roleNameFieldSchema.optional(),
    description: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((value) =>
        value === undefined ? undefined : value && value.length > 0 ? value : null
      ),
    permission_ids: rolePermissionIdsSchema.optional()
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.description !== undefined ||
      value.permission_ids !== undefined,
    { message: 'At least one field must be provided to update a role.' }
  )

export const createRoleFormSchema = z.object({
  name: roleNameFieldSchema,
  description: z.string().trim(),
  permission_ids: rolePermissionIdsSchema
})

export type StoreRoleSchema = z.infer<typeof storeRoleSchema>
export type UpdateRoleSchema = z.infer<typeof updateRoleSchema>
export type RoleIdSchema = z.infer<typeof roleIdSchema>
export type CreateRoleFormValues = z.infer<typeof createRoleFormSchema>

export function mapCreateRoleFormToStorePayload(values: CreateRoleFormValues): StoreRolePayload {
  return {
    name: values.name.trim(),
    description: values.description.trim() ? values.description.trim() : null,
    permission_ids: values.permission_ids
  }
}
