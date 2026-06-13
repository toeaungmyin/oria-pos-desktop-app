import { z } from 'zod'

import type { LoginPayload } from './types'

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your username or phone number.'),
  password: z.string().min(1, 'Enter your password.')
})

/** Client-side login form schema (mirrors the IPC payload contract). */
export const loginFormSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your username or phone number.'),
  password: z.string().min(1, 'Enter your password.')
})

export type LoginSchema = z.infer<typeof loginSchema>
export type LoginFormValues = z.infer<typeof loginFormSchema>

export function mapLoginFormToPayload(values: LoginFormValues): LoginPayload {
  return {
    identifier: values.identifier.trim(),
    password: values.password
  }
}
