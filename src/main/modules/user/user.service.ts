import type { z } from 'zod'

import type {
  CheckUsernamePayload,
  StoreUserPayload,
  UpdateUserPayload,
  UserDTO,
  UserIndexPayload,
  PaginatedUsers
} from '@shared/user/types'
import { hashPassword } from '../../core/password'
import type { IUserRepository } from './user.repository'
import {
  checkUsernameSchema,
  storeUserSchema,
  updateUserSchema,
  userIdSchema
} from './user.schemas'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class UserNotFoundError extends Error {
  constructor(id: string) {
    super(`User with id ${id} was not found.`)
    this.name = 'UserNotFoundError'
  }
}

export class EmailAlreadyExistsError extends Error {
  constructor(email: string) {
    super(`An account with email "${email}" already exists.`)
    this.name = 'EmailAlreadyExistsError'
  }
}

export class UsernameAlreadyExistsError extends Error {
  constructor(username: string) {
    super(`An account with username "${username}" already exists.`)
    this.name = 'UsernameAlreadyExistsError'
  }
}

export class PhoneAlreadyExistsError extends Error {
  constructor(phoneNumber: string) {
    super(`An account with phone number "${phoneNumber}" already exists.`)
    this.name = 'PhoneAlreadyExistsError'
  }
}

/** Application transactional logic for user lifecycle operations. */
export class UserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async index(payload?: UserIndexPayload): Promise<PaginatedUsers> {
    const { records, total } = await this.userRepository.findAll(payload)
    const dtos = records.map((user) => user.toDTO())
    return {
      users: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<UserDTO> {
    const parsedId = this.parse(userIdSchema, { id })
    const user = await this.userRepository.findById(parsedId.id)

    if (!user) {
      throw new UserNotFoundError(parsedId.id)
    }

    return user.toDTO()
  }

  async store(payload: StoreUserPayload): Promise<UserDTO> {
    const input = this.parse(storeUserSchema, payload)
    const email = this.normalizeEmail(input.email)
    const username = input.username.trim().toLowerCase()
    const phoneNumber = this.normalizePhoneNumber(input.phone_number)
    const name = input.name.trim()

    if (email) {
      const existingEmail = await this.userRepository.findByEmail(email)
      if (existingEmail) {
        throw new EmailAlreadyExistsError(email)
      }
    }

    const existingUsername = await this.userRepository.findByUsername(username)
    if (existingUsername) {
      throw new UsernameAlreadyExistsError(username)
    }

    if (phoneNumber) {
      const existingPhone = await this.userRepository.findByPhoneNumber(phoneNumber)
      if (existingPhone) {
        throw new PhoneAlreadyExistsError(phoneNumber)
      }
    }

    const user = await this.userRepository.create({
      name,
      email,
      username,
      phone_number: phoneNumber,
      password: await hashPassword(input.password)
    })

    return user.toDTO()
  }

  async update(payload: UpdateUserPayload): Promise<UserDTO> {
    const input = this.parse(updateUserSchema, payload)
    const existing = await this.userRepository.findById(input.id)

    if (!existing) {
      throw new UserNotFoundError(input.id)
    }

    if (input.email !== undefined) {
      const email = this.normalizeEmail(input.email)

      if (email) {
        const emailOwner = await this.userRepository.findByEmail(email)

        if (emailOwner && emailOwner.id !== input.id) {
          throw new EmailAlreadyExistsError(email)
        }
      }
    }

    if (input.username !== undefined) {
      const username = input.username.trim().toLowerCase()
      const usernameOwner = await this.userRepository.findByUsername(username)

      if (usernameOwner && usernameOwner.id !== input.id) {
        throw new UsernameAlreadyExistsError(username)
      }
    }

    if (input.phone_number !== undefined) {
      const phoneNumber = this.normalizePhoneNumber(input.phone_number)

      if (phoneNumber) {
        const phoneOwner = await this.userRepository.findByPhoneNumber(phoneNumber)

        if (phoneOwner && phoneOwner.id !== input.id) {
          throw new PhoneAlreadyExistsError(phoneNumber)
        }
      }
    }

    const user = await this.userRepository.update(input.id, {
      name: input.name?.trim(),
      email: input.email === undefined ? undefined : this.normalizeEmail(input.email),
      username: input.username?.trim().toLowerCase(),
      phone_number:
        input.phone_number === undefined
          ? undefined
          : this.normalizePhoneNumber(input.phone_number),
      password: input.password === undefined ? undefined : await hashPassword(input.password)
    })

    return user.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsedId = this.parse(userIdSchema, { id })
    const existing = await this.userRepository.findById(parsedId.id)

    if (!existing) {
      throw new UserNotFoundError(parsedId.id)
    }

    await this.userRepository.delete(parsedId.id)
  }

  async checkUsername(payload: CheckUsernamePayload): Promise<{ available: boolean }> {
    const input = this.parse(checkUsernameSchema, payload)
    const username = input.username.trim().toLowerCase()
    const existing = await this.userRepository.findByUsername(username)

    return { available: !existing }
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ValidationError(message)
    }

    return result.data
  }

  private normalizeEmail(email?: string | null): string | null {
    if (email == null) return null
    const trimmed = email.trim().toLowerCase()
    return trimmed.length > 0 ? trimmed : null
  }

  private normalizePhoneNumber(phoneNumber?: string | null): string | null {
    if (phoneNumber == null) return null
    const trimmed = phoneNumber.trim()
    return trimmed.length > 0 ? trimmed : null
  }
}
