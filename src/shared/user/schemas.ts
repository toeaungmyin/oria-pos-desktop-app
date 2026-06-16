import { z } from 'zod'

import type { StoreUserPayload } from './types'

export const userIdSchema = z.object({
  id: z.uuid('User id must be a valid UUID.')
})

export const usernameFieldSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters.')
  .max(32, 'Username must be at most 32 characters.')
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    'Username can only contain letters, numbers, dots, dashes, and underscores.'
  )

export const optionalEmailFieldSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || z.email().safeParse(value).success,
    'Email format is invalid.'
  )
  .transform((value) => (value === '' ? null : value))

export const optionalPhoneFieldSchema = z
  .string()
  .trim()
  .refine((value) => value === '' || value.length >= 7, 'Phone number is too short.')
  .transform((value) => (value === '' ? null : value))

export const checkUsernameSchema = z.object({
  username: usernameFieldSchema
})

export const storeUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  email: z.preprocess((value) => (value == null ? '' : value), optionalEmailFieldSchema),
  username: usernameFieldSchema,
  phone_number: z.preprocess((value) => (value == null ? '' : value), optionalPhoneFieldSchema),
  password: z.string().min(8, 'Password must be at least 8 characters.')
})

export const updateUserSchema = z
  .object({
    id: z.uuid('User id must be a valid UUID.'),
    name: z.string().trim().min(1, 'Name is required.').optional(),
    email: optionalEmailFieldSchema.nullable().optional(),
    username: usernameFieldSchema.optional(),
    phone_number: optionalPhoneFieldSchema.nullable().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters.').optional()
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.email !== undefined ||
      value.username !== undefined ||
      value.phone_number !== undefined ||
      value.password !== undefined,
    { message: 'At least one field must be provided to update a user.' }
  )

/** Client-side create-user form schema (string fields for React Hook Form). */
export const createUserFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Email format is invalid.'
    ),
  username: usernameFieldSchema,
  phone_number: z
    .string()
    .trim()
    .refine((value) => value === '' || value.length >= 7, 'Phone number is too short.'),
  password: z.string().min(8, 'Password must be at least 8 characters.')
})

export type StoreUserSchema = z.infer<typeof storeUserSchema>
export type UpdateUserSchema = z.infer<typeof updateUserSchema>
export type UserIdSchema = z.infer<typeof userIdSchema>
export type CreateUserFormValues = z.infer<typeof createUserFormSchema>

export function mapCreateUserFormToStorePayload(values: CreateUserFormValues): StoreUserPayload {
  return {
    name: values.name.trim(),
    email: values.email.trim() ? values.email.trim() : null,
    username: values.username.trim(),
    phone_number: values.phone_number.trim() ? values.phone_number.trim() : null,
    password: values.password
  }
}

/** Client-side edit-user form schema. All contact fields are optional; password is optional. */
export const editUserFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Email format is invalid.'
    ),
  username: usernameFieldSchema,
  phone_number: z
    .string()
    .trim()
    .refine((value) => value === '' || value.length >= 7, 'Phone number is too short.'),
  password: z
    .string()
    .refine(
      (value) => value === '' || value.length >= 8,
      'Password must be at least 8 characters.'
    )
})

export type EditUserFormValues = z.infer<typeof editUserFormSchema>

import type { UpdateUserPayload } from './types'

export function mapEditUserFormToUpdatePayload(
  id: string,
  values: EditUserFormValues
): UpdateUserPayload {
  return {
    id,
    name: values.name.trim(),
    email: values.email.trim() || null,
    username: values.username.trim(),
    phone_number: values.phone_number.trim() || null,
    password: values.password || undefined
  }
}

