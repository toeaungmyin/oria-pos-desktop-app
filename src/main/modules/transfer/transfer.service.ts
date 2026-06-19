import { z } from 'zod'
import type {
  TransferIndexPayload,
  StoreTransferPayload,
  UpdateTransferStatusPayload,
  StockTransferDTO,
  PaginatedTransfers
} from '@shared/transfer/types'
import {
  transferIndexSchema,
  storeTransferSchema,
  updateTransferStatusSchema
} from '@shared/transfer/schemas'
import type { ITransferRepository } from './transfer.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class TransferNotFoundError extends Error {
  constructor(id: string) {
    super(`Transfer order with id ${id} was not found.`)
    this.name = 'TransferNotFoundError'
  }
}

export class TransferService {
  constructor(private readonly transferRepository: ITransferRepository) {}

  async index(payload?: TransferIndexPayload): Promise<PaginatedTransfers> {
    const input = this.parse(transferIndexSchema, payload || {})
    const { records, total } = await this.transferRepository.findAll(input)
    return {
      records: records.map((t) => t.toDTO()),
      total,
      page: input.page ?? 1,
      pageSize: input.pageSize ?? 10
    }
  }

  async show(id: string): Promise<StockTransferDTO> {
    if (!z.string().uuid().safeParse(id).success) {
      throw new ValidationError('Invalid Transfer ID format.')
    }
    const transfer = await this.transferRepository.findById(id)
    if (!transfer) {
      throw new TransferNotFoundError(id)
    }
    return transfer.toDTO()
  }

  async store(payload: StoreTransferPayload): Promise<StockTransferDTO> {
    const input = this.parse(storeTransferSchema, payload)
    const transfer = await this.transferRepository.create(input)
    return transfer.toDTO()
  }

  async updateStatus(payload: UpdateTransferStatusPayload): Promise<StockTransferDTO> {
    const input = this.parse(updateTransferStatusSchema, payload)
    const transfer = await this.transferRepository.updateStatus(input.id, input.status)
    return transfer.toDTO()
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
