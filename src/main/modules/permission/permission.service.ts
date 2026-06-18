import type { z } from 'zod'

import type {
  PermissionDTO,
  StorePermissionPayload,
  UpdatePermissionPayload
} from '@shared/permission/types'
import type { IPermissionRepository } from './permission.repository'
import {
  permissionIdSchema,
  storePermissionSchema,
  updatePermissionSchema
} from './permission.schemas'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class PermissionNotFoundError extends Error {
  constructor(id: string) {
    super(`Permission with id ${id} was not found.`)
    this.name = 'PermissionNotFoundError'
  }
}

export class PermissionNameExistsError extends Error {
  constructor(name: string) {
    super(`A permission named "${name}" already exists.`)
    this.name = 'PermissionNameExistsError'
  }
}

/** Application transactional logic for permission lifecycle operations. */
export class PermissionService {
  constructor(private readonly permissionRepository: IPermissionRepository) {}

  async index(): Promise<PermissionDTO[]> {
    const permissions = await this.permissionRepository.findAll()
    return permissions.map((permission) => permission.toDTO())
  }

  async show(id: string): Promise<PermissionDTO> {
    const parsedId = this.parse(permissionIdSchema, { id })
    const permission = await this.permissionRepository.findById(parsedId.id)

    if (!permission) {
      throw new PermissionNotFoundError(parsedId.id)
    }

    return permission.toDTO()
  }

  async store(payload: StorePermissionPayload): Promise<PermissionDTO> {
    const input = this.parse(storePermissionSchema, payload)
    const name = input.name.trim().toLowerCase()

    const existing = await this.permissionRepository.findByName(name)
    if (existing) {
      throw new PermissionNameExistsError(name)
    }

    const permission = await this.permissionRepository.create({
      name,
      description: input.description ?? null
    })

    return permission.toDTO()
  }

  async update(payload: UpdatePermissionPayload): Promise<PermissionDTO> {
    const input = this.parse(updatePermissionSchema, payload)
    const existing = await this.permissionRepository.findById(input.id)

    if (!existing) {
      throw new PermissionNotFoundError(input.id)
    }

    if (input.name !== undefined) {
      const name = input.name.trim().toLowerCase()
      const owner = await this.permissionRepository.findByName(name)

      if (owner && owner.id !== input.id) {
        throw new PermissionNameExistsError(name)
      }
    }

    const permission = await this.permissionRepository.update(input.id, {
      name: input.name?.trim().toLowerCase(),
      description: input.description
    })

    return permission.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsedId = this.parse(permissionIdSchema, { id })
    const existing = await this.permissionRepository.findById(parsedId.id)

    if (!existing) {
      throw new PermissionNotFoundError(parsedId.id)
    }

    await this.permissionRepository.delete(parsedId.id)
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
