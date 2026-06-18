import type { SettingsDTO } from '@shared/settings/types'

type SettingsRecord = {
  id: string
  is_data_seeded: boolean
  locale: string
  currency: string
  theme: string
  use_subunits: boolean
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
}

/** Domain settings model detached from Prisma structures. */
export class SettingsEntity {
  constructor(
    public readonly id: string,
    public readonly is_data_seeded: boolean,
    public readonly locale: string,
    public readonly currency: string,
    public readonly theme: string,
    public readonly use_subunits: boolean,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: SettingsRecord): SettingsEntity {
    return new SettingsEntity(
      record.id,
      record.is_data_seeded,
      record.locale,
      record.currency,
      record.theme,
      record.use_subunits,
      record.deleted_at,
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): SettingsDTO {
    return {
      id: this.id,
      is_data_seeded: this.is_data_seeded,
      locale: this.locale,
      currency: this.currency,
      theme: this.theme,
      use_subunits: this.use_subunits,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null
    }
  }
}

export type UpdateSettingsInput = {
  locale?: string
  currency?: string
  theme?: string
  use_subunits?: boolean
}
