import type { GetStockLevelsPayload, AdjustStockPayload } from '@shared/stock/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { StockEntity } from './stock.entity'

export interface IStockRepository {
  findLevels(payload: GetStockLevelsPayload): Promise<{ records: StockEntity[]; total: number }>
  findSingleLevel(variantId: string, locationId: string): Promise<StockEntity | null>
  updateReorderLevel(variantId: string, locationId: string, reorderLevel: number): Promise<StockEntity>
  adjustStock(payload: AdjustStockPayload): Promise<StockEntity>
}

export class PrismaStockRepository implements IStockRepository {
  async findLevels(payload: GetStockLevelsPayload): Promise<{ records: StockEntity[]; total: number }> {
    const { location_id, search, page = 1, pageSize = 10, sortBy = 'name', sortOrder = 'asc' } = payload
    const client = DatabaseEngine.getInstance().getClient()

    // Query filters to fetch all active product variants matching search criteria
    const where = {
      deleted_at: null,
      product: {
        deleted_at: null,
        status: 'ACTIVE'
      },
      ...(search
        ? {
            OR: [
              { sku: { contains: search } },
              { product: { name: { contains: search } } }
            ]
          }
        : {})
    }

    const total = await client.productVariant.count({ where })

    // Build sorting logic
    let orderBy: any = { sku: 'asc' }
    if (sortBy === 'name') {
      orderBy = { product: { name: sortOrder } }
    } else if (sortBy === 'sku') {
      orderBy = { sku: sortOrder }
    }

    // Query variants, including product name, attribute values, and stock for the active location
    const records = await client.productVariant.findMany({
      where,
      include: {
        product: {
          select: { name: true }
        },
        attribute_values: {
          include: {
            attribute_key: {
              select: { name: true }
            }
          }
        },
        stocks: {
          where: {
            location_id,
            deleted_at: null
          }
        }
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((r) => StockEntity.fromRecord(r, location_id)),
      total
    }
  }

  async findSingleLevel(variantId: string, locationId: string): Promise<StockEntity | null> {
    const client = DatabaseEngine.getInstance().getClient()
    const record = await client.productVariant.findFirst({
      where: {
        id: variantId,
        deleted_at: null
      },
      include: {
        product: {
          select: { name: true }
        },
        attribute_values: {
          include: {
            attribute_key: {
              select: { name: true }
            }
          }
        },
        stocks: {
          where: {
            location_id: locationId,
            deleted_at: null
          }
        }
      }
    })

    return record ? StockEntity.fromRecord(record, locationId) : null
  }

  async updateReorderLevel(
    variantId: string,
    locationId: string,
    reorderLevel: number
  ): Promise<StockEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    // On-demand Upsert: Creates the StockItem if it does not exist
    await client.stockItem.upsert({
      where: {
        variant_id_location_id: {
          variant_id: variantId,
          location_id: locationId
        }
      },
      update: {
        reorder_level: reorderLevel
      },
      create: {
        variant_id: variantId,
        location_id: locationId,
        reorder_level: reorderLevel,
        quantity_on_hand: 0.0,
        reserved_stock: 0.0
      }
    })

    const updated = await this.findSingleLevel(variantId, locationId)
    if (!updated) {
      throw new Error('Failed to retrieve updated stock levels.')
    }
    return updated
  }

  async adjustStock(payload: AdjustStockPayload): Promise<StockEntity> {
    const { variant_id, location_id, quantity_change, reason, approved_by } = payload
    const client = DatabaseEngine.getInstance().getClient()

    // Execute adjustment, stock modification, and movement logging in an atomic transaction
    await client.$transaction(async (tx) => {
      // 1. Fetch current stock item
      const stockItem = await tx.stockItem.findUnique({
        where: {
          variant_id_location_id: {
            variant_id,
            location_id
          }
        }
      })

      const currentQty = stockItem?.quantity_on_hand ?? 0.0
      const newQty = currentQty + quantity_change

      if (newQty < 0) {
        throw new Error('Stock quantity on hand cannot be negative.')
      }

      // 2. Upsert stock item
      await tx.stockItem.upsert({
        where: {
          variant_id_location_id: {
            variant_id,
            location_id
          }
        },
        update: {
          quantity_on_hand: newQty
        },
        create: {
          variant_id,
          location_id,
          quantity_on_hand: newQty,
          reorder_level: 0.0,
          reserved_stock: 0.0
        }
      })

      // 3. Create Stock Adjustment Audit log
      const adjustment = await tx.stockAdjustment.create({
        data: {
          variant_id,
          location_id,
          quantity_change,
          reason,
          approved_by
        }
      })

      // 4. Create Stock Movement Audit trail entry
      await tx.stockMovement.create({
        data: {
          variant_id,
          location_id,
          type: 'ADJUSTMENT',
          quantity_change,
          reference_id: adjustment.id
        }
      })
    })

    const updated = await this.findSingleLevel(variant_id, location_id)
    if (!updated) {
      throw new Error('Failed to retrieve updated stock levels.')
    }
    return updated
  }
}
