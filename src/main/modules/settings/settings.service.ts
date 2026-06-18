import { z } from 'zod'
import type { SettingsDTO, UpdateSettingsPayload } from '@shared/settings/types'
import { updateSettingsSchema } from '@shared/settings/schemas'
import type { ISettingsRepository } from './settings.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class SettingsService {
  constructor(private readonly settingsRepository: ISettingsRepository) {}

  async get(): Promise<SettingsDTO> {
    const settings = await this.settingsRepository.get()
    return settings.toDTO()
  }

  async update(payload: UpdateSettingsPayload): Promise<SettingsDTO> {
    const input = this.parse(updateSettingsSchema, payload)
    
    const settings = await this.settingsRepository.update({
      locale: input.locale,
      currency: input.currency,
      theme: input.theme,
      use_subunits: input.use_subunits
    })

    return settings.toDTO()
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ValidationError(message)
    }

    return result.data
  }
}
