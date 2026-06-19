import type { AdjustmentIndexPayload } from '@shared/adjustment/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { AdjustmentEntity } from './adjustment.entity'

export interface IAdjustmentRepository {
  findAll(options?: AdjustmentIndexPayload): Promise<{ records: AdjustmentEntity[]; total: number }>
}

export class PrismaAdjustmentRepository implements IAdjustmentRepository {
  async findAll(options?: AdjustmentIndexPayload): Promise<{ records: AdjustmentEntity[]; total: number }> {
    const search = options?.search
    const location_id = options?.location_id
    const reason = options?.reason
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'timestamp'
    const sortOrder = options?.sortOrder ?? 'desc'

    const where = {
      deleted_at: null,
      ...(location_id ? { location_id } : {}),
      ...(reason ? { reason } : {}),
      ...(search
        ? {
            OR: [
              { approved_by: { contains: search } },
              {
                variant: {
                  OR: [
                    { sku: { contains: search } },
                    { product: { name: { contains: search } } }
                  ]
                }
              }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.stockAdjustment.count({ where })

    let orderBy: any = { timestamp: 'desc' }
    if (sortBy === 'timestamp') {
      orderBy = { timestamp: sortOrder }
    } else if (sortBy === 'quantity_change') {
      orderBy = { quantity_change: sortOrder }
    } else if (sortBy === 'reason') {
      orderBy = { reason: sortOrder }
    }

    // Query adjustments along with details about the variant, product, and attributes
    const records = await client.stockAdjustment.findMany({
      where,
      include: {
        variant: {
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
            }
          }
        }
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    // Resolve location names (since no direct Prisma relation to Location model exists)
    const distinctLocationIds = Array.from(new Set(records.map((r) => r.location_id)))
    const locations = await client.location.findMany({
      where: {
        id: { in: distinctLocationIds }
      },
      select: {
        id: true,
        name: true
      }
    })

    const locationNameMap = locations.reduce<Record<string, string>>((acc, loc) => {
      acc[loc.id] = loc.name
      return acc
    }, {})

    const entities = records.map((record) => {
      const locationName = locationNameMap[record.location_id] ?? 'Unknown Location'
      return AdjustmentEntity.fromRecord(record, locationName)
    })

    return {
      records: entities,
      total
    }
  }
}
