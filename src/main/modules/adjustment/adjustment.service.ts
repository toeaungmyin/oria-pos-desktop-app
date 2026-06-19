import { z } from 'zod'
import type {
  AdjustmentIndexPayload,
  PaginatedAdjustments
} from '@shared/adjustment/types'
import { adjustmentIndexSchema } from '@shared/adjustment/schemas'
import type { IAdjustmentRepository } from './adjustment.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class AdjustmentService {
  constructor(private readonly adjustmentRepository: IAdjustmentRepository) {}

  async index(payload?: AdjustmentIndexPayload): Promise<PaginatedAdjustments> {
    const input = this.parse(adjustmentIndexSchema, payload || {})
    const { records, total } = await this.adjustmentRepository.findAll(input)
    return {
      records: records.map((adj) => adj.toDTO()),
      total,
      page: input.page ?? 1,
      pageSize: input.pageSize ?? 10
    }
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
