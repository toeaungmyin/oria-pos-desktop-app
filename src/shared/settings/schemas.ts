import { z } from 'zod'
import type { UpdateSettingsPayload } from './types'

export const updateSettingsSchema = z.object({
  locale: z.string().min(2, 'Locale must be at least 2 characters.').optional(),
  currency: z.string().min(1, 'Currency must be at least 1 character.').optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  use_subunits: z.boolean().optional()
})

export type UpdateSettingsSchema = z.infer<typeof updateSettingsSchema>

export const settingsFormSchema = z.object({
  locale: z.string().trim().min(2, 'Locale must be at least 2 characters.'),
  currency: z.string().trim().min(1, 'Currency must be at least 1 character.'),
  theme: z.enum(['light', 'dark', 'system']),
  use_subunits: z.boolean()
})

export type SettingsFormValues = z.infer<typeof settingsFormSchema>

export function mapFormToUpdatePayload(values: SettingsFormValues): UpdateSettingsPayload {
  return {
    locale: values.locale.trim(),
    currency: values.currency.trim(),
    theme: values.theme,
    use_subunits: values.use_subunits
  }
}
