import type { z } from 'zod'

import type { IPermissionRepository } from '../permission/permission.repository'
import type { StoreRolePayload, RoleDTO, UpdateRolePayload } from '@shared/role/types'
import type { IRoleRepository } from './role.repository'
import { roleIdSchema, storeRoleSchema, updateRoleSchema } from './role.schemas'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class RoleNotFoundError extends Error {
  constructor(id: string) {
    super(`Role with id ${id} was not found.`)
    this.name = 'RoleNotFoundError'
  }
}

export class RoleNameExistsError extends Error {
  constructor(name: string) {
    super(`A role named "${name}" already exists.`)
    this.name = 'RoleNameExistsError'
  }
}

/** Application transactional logic for role lifecycle operations. */
export class RoleService {
  constructor(
    private readonly roleRepository: IRoleRepository,
    private readonly permissionRepository: IPermissionRepository
  ) {}

  async index(): Promise<RoleDTO[]> {
    const roles = await this.roleRepository.findAll()
    return roles.map((role) => role.toDTO())
  }

  async show(id: string): Promise<RoleDTO> {
    const parsedId = this.parse(roleIdSchema, { id })
    const role = await this.roleRepository.findById(parsedId.id)

    if (!role) {
      throw new RoleNotFoundError(parsedId.id)
    }

    return role.toDTO()
  }

  async store(payload: StoreRolePayload): Promise<RoleDTO> {
    const input = this.parse(storeRoleSchema, payload)
    const name = input.name.trim().toLowerCase()
    const permissionIds = await this.resolvePermissionIds(input.permission_ids)

    const existing = await this.roleRepository.findByName(name)
    if (existing) {
      throw new RoleNameExistsError(name)
    }

    const role = await this.roleRepository.create({
      name,
      description: input.description ?? null,
      permission_ids: permissionIds
    })

    return role.toDTO()
  }

  async update(payload: UpdateRolePayload): Promise<RoleDTO> {
    const input = this.parse(updateRoleSchema, payload)
    const existing = await this.roleRepository.findById(input.id)

    if (!existing) {
      throw new RoleNotFoundError(input.id)
    }

    if (input.name !== undefined) {
      const name = input.name.trim().toLowerCase()
      const owner = await this.roleRepository.findByName(name)

      if (owner && owner.id !== input.id) {
        throw new RoleNameExistsError(name)
      }
    }

    const permissionIds =
      input.permission_ids === undefined
        ? undefined
        : await this.resolvePermissionIds(input.permission_ids)

    const role = await this.roleRepository.update(input.id, {
      name: input.name?.trim().toLowerCase(),
      description: input.description,
      permission_ids: permissionIds
    })

    return role.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsedId = this.parse(roleIdSchema, { id })
    const existing = await this.roleRepository.findById(parsedId.id)

    if (!existing) {
      throw new RoleNotFoundError(parsedId.id)
    }

    await this.roleRepository.delete(parsedId.id)
  }

  private async resolvePermissionIds(permissionIds: string[]): Promise<string[]> {
    const uniqueIds = [...new Set(permissionIds)]

    if (uniqueIds.length === 0) {
      return []
    }

    const permissions = await this.permissionRepository.findManyByIds(uniqueIds)

    if (permissions.length !== uniqueIds.length) {
      throw new ValidationError('One or more permissions are invalid.')
    }

    return uniqueIds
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
