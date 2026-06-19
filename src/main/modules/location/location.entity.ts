import type { LocationDTO } from '@shared/location/types'

type LocationRecord = {
  id: string
  name: string
  address: string | null
  is_warehouse: boolean
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
}

/** Domain location model detached from Prisma structures. */
export class LocationEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly address: string | null,
    public readonly is_warehouse: boolean,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: LocationRecord): LocationEntity {
    return new LocationEntity(
      record.id,
      record.name,
      record.address,
      record.is_warehouse,
      record.deleted_at,
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): LocationDTO {
    return {
      id: this.id,
      name: this.name,
      address: this.address,
      is_warehouse: this.is_warehouse,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null
    }
  }
}

export type StoreLocationInput = {
  name: string
  address: string | null
  is_warehouse: boolean
}

export type UpdateLocationInput = {
  name?: string
  address?: string | null
  is_warehouse?: boolean
}
