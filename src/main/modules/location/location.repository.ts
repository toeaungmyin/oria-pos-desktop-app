import type { LocationIndexPayload } from '@shared/location/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import {
  LocationEntity,
  type StoreLocationInput,
  type UpdateLocationInput
} from './location.entity'

const activeLocationFilter = { deleted_at: null } as const

export interface ILocationRepository {
  findAll(options?: LocationIndexPayload): Promise<{ records: LocationEntity[]; total: number }>
  findById(id: string): Promise<LocationEntity | null>
  findByName(name: string): Promise<LocationEntity | null>
  create(input: StoreLocationInput): Promise<LocationEntity>
  update(id: string, input: UpdateLocationInput): Promise<LocationEntity>
  delete(id: string): Promise<void>
  hasActiveStock(id: string): Promise<boolean>
}

export class PrismaLocationRepository implements ILocationRepository {
  async findAll(
    options?: LocationIndexPayload
  ): Promise<{ records: LocationEntity[]; total: number }> {
    const search = options?.search
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'name'
    const sortOrder = options?.sortOrder ?? 'asc'

    const where = {
      ...activeLocationFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { address: { contains: search } }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.location.count({ where })

    let orderBy: any = { name: 'asc' }
    if (sortBy === 'name') {
      orderBy = { name: sortOrder }
    } else if (sortBy === 'address') {
      orderBy = { address: sortOrder }
    } else if (sortBy === 'is_warehouse') {
      orderBy = { is_warehouse: sortOrder }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    }

    const records = await client.location.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((record) => LocationEntity.fromRecord(record)),
      total
    }
  }

  async findById(id: string): Promise<LocationEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .location.findFirst({
        where: { id, ...activeLocationFilter }
      })

    return record ? LocationEntity.fromRecord(record) : null
  }

  async findByName(name: string): Promise<LocationEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .location.findFirst({
        where: {
          name: { equals: name },
          ...activeLocationFilter
        }
      })

    return record ? LocationEntity.fromRecord(record) : null
  }

  async create(input: StoreLocationInput): Promise<LocationEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .location.create({
        data: {
          name: input.name.trim(),
          address: input.address,
          is_warehouse: input.is_warehouse
        }
      })

    return LocationEntity.fromRecord(record)
  }

  async update(id: string, input: UpdateLocationInput): Promise<LocationEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .location.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.address !== undefined ? { address: input.address } : {}),
          ...(input.is_warehouse !== undefined ? { is_warehouse: input.is_warehouse } : {})
        }
      })

    return LocationEntity.fromRecord(record)
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .location.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }

  async hasActiveStock(id: string): Promise<boolean> {
    const count = await DatabaseEngine.getInstance()
      .getClient()
      .stockItem.count({
        where: {
          location_id: id,
          OR: [
            { quantity_on_hand: { gt: 0 } },
            { reserved_stock: { gt: 0 } }
          ],
          deleted_at: null
        }
      })
    return count > 0
  }
}
