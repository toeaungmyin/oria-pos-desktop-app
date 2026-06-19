import { z } from 'zod'
import type {
  GetStockLevelsPayload,
  AdjustStockPayload,
  UpdateReorderLevelPayload,
  StockItemDTO,
  PaginatedStockLevels
} from '@shared/stock/types'
import { adjustStockSchema, updateReorderLevelSchema } from '@shared/stock/schemas'
import type { IStockRepository } from './stock.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class StockService {
  constructor(private readonly stockRepository: IStockRepository) {}

  async getLevels(payload: GetStockLevelsPayload): Promise<PaginatedStockLevels> {
    if (!payload.location_id) {
      throw new ValidationError('Location ID is required.')
    }
    const { records, total } = await this.stockRepository.findLevels(payload)
    return {
      records: records.map((r) => r.toDTO()),
      total,
      page: payload.page ?? 1,
      pageSize: payload.pageSize ?? 10
    }
  }

  async adjust(payload: AdjustStockPayload): Promise<StockItemDTO> {
    const input = this.parse(adjustStockSchema, payload)
    const updated = await this.stockRepository.adjustStock(input)
    return updated.toDTO()
  }

  async updateReorderLevel(payload: UpdateReorderLevelPayload): Promise<StockItemDTO> {
    const input = this.parse(updateReorderLevelSchema, payload)
    const updated = await this.stockRepository.updateReorderLevel(
      input.variant_id,
      input.location_id,
      input.reorder_level
    )
    return updated.toDTO()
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
