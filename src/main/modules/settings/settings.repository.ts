import { DatabaseEngine } from '../../core/DatabaseEngine'
import { SettingsEntity, type UpdateSettingsInput } from './settings.entity'

export interface ISettingsRepository {
  get(): Promise<SettingsEntity>
  update(input: UpdateSettingsInput): Promise<SettingsEntity>
}

export class PrismaSettingsRepository implements ISettingsRepository {
  async get(): Promise<SettingsEntity> {
    const client = DatabaseEngine.getInstance().getClient()
    
    // Fetch or create the default settings row
    let record = await client.settings.findUnique({
      where: { id: 'default' }
    })

    if (!record) {
      record = await client.settings.create({
        data: {
          id: 'default',
          is_data_seeded: false,
          locale: 'en-US',
          currency: 'MMK',
          theme: 'system',
          use_subunits: true
        }
      })
    }

    return SettingsEntity.fromRecord(record)
  }

  async update(input: UpdateSettingsInput): Promise<SettingsEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    const record = await client.settings.upsert({
      where: { id: 'default' },
      update: {
        ...(input.locale !== undefined ? { locale: input.locale } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.theme !== undefined ? { theme: input.theme } : {}),
        ...(input.use_subunits !== undefined ? { use_subunits: input.use_subunits } : {})
      },
      create: {
        id: 'default',
        locale: input.locale ?? 'en-US',
        currency: input.currency ?? 'MMK',
        theme: input.theme ?? 'system',
        use_subunits: input.use_subunits ?? true,
        is_data_seeded: false
      }
    })

    return SettingsEntity.fromRecord(record)
  }
}
