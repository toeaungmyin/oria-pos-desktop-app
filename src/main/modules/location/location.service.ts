import { z } from 'zod'
import type {
  StoreLocationPayload,
  UpdateLocationPayload,
  LocationDTO,
  LocationIndexPayload,
  PaginatedLocations
} from '@shared/location/types'
import {
  storeLocationSchema,
  updateLocationSchema,
  locationIdSchema
} from '@shared/location/schemas'
import type { ILocationRepository } from './location.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class LocationNotFoundError extends Error {
  constructor(id: string) {
    super(`Location with id ${id} was not found.`)
    this.name = 'LocationNotFoundError'
  }
}

export class LocationNameAlreadyExistsError extends Error {
  constructor(name: string) {
    super(`A location with name "${name}" already exists.`)
    this.name = 'LocationNameAlreadyExistsError'
  }
}

export class LocationNotEmptyError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LocationNotEmptyError'
  }
}

export class LocationService {
  constructor(private readonly locationRepository: ILocationRepository) {}

  async index(payload?: LocationIndexPayload): Promise<PaginatedLocations> {
    const { records, total } = await this.locationRepository.findAll(payload)
    const dtos = records.map((loc) => loc.toDTO())
    return {
      locations: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<LocationDTO> {
    const parsed = this.parse(locationIdSchema, { id })
    const location = await this.locationRepository.findById(parsed.id)

    if (!location) {
      throw new LocationNotFoundError(parsed.id)
    }

    return location.toDTO()
  }

  async store(payload: StoreLocationPayload): Promise<LocationDTO> {
    const input = this.parse(storeLocationSchema, payload)
    const name = input.name.trim()

    // Check for duplicate name
    const existing = await this.locationRepository.findByName(name)
    if (existing) {
      throw new LocationNameAlreadyExistsError(name)
    }

    const location = await this.locationRepository.create({
      name,
      address: input.address || null,
      is_warehouse: input.is_warehouse
    })

    return location.toDTO()
  }

  async update(payload: UpdateLocationPayload): Promise<LocationDTO> {
    const input = this.parse(updateLocationSchema, payload)
    const existing = await this.locationRepository.findById(input.id)

    if (!existing) {
      throw new LocationNotFoundError(input.id)
    }

    // Check for duplicate name if name is changing
    if (input.name !== undefined) {
      const name = input.name.trim()
      const nameOwner = await this.locationRepository.findByName(name)
      if (nameOwner && nameOwner.id !== input.id) {
        throw new LocationNameAlreadyExistsError(name)
      }
    }

    const location = await this.locationRepository.update(input.id, {
      name: input.name,
      address: input.address,
      is_warehouse: input.is_warehouse
    })

    return location.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsed = this.parse(locationIdSchema, { id })
    const existing = await this.locationRepository.findById(parsed.id)

    if (!existing) {
      throw new LocationNotFoundError(parsed.id)
    }

    // Safety Guardrail: A location cannot be deleted if there is active stock associated with it.
    const hasActiveStock = await this.locationRepository.hasActiveStock(parsed.id)
    if (hasActiveStock) {
      throw new LocationNotEmptyError('Cannot delete location because it still has active stock inventory.')
    }

    await this.locationRepository.delete(parsed.id)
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
