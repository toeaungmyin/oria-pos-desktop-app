import type { TransferIndexPayload, StoreTransferPayload } from '@shared/transfer/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import { TransferEntity } from './transfer.entity'

export interface ITransferRepository {
  findAll(options?: TransferIndexPayload): Promise<{ records: TransferEntity[]; total: number }>
  findById(id: string): Promise<TransferEntity | null>
  create(payload: StoreTransferPayload): Promise<TransferEntity>
  updateStatus(id: string, status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'): Promise<TransferEntity>
}

export class PrismaTransferRepository implements ITransferRepository {
  private async getLocationNames(records: any[]): Promise<Record<string, string>> {
    const client = DatabaseEngine.getInstance().getClient()
    const locationIds = Array.from(
      new Set(records.flatMap((r) => [r.from_location_id, r.to_location_id]))
    )
    const locations = await client.location.findMany({
      where: { id: { in: locationIds } },
      select: { id: true, name: true }
    })
    return locations.reduce<Record<string, string>>((acc, loc) => {
      acc[loc.id] = loc.name
      return acc
    }, {})
  }

  async findAll(options?: TransferIndexPayload): Promise<{ records: TransferEntity[]; total: number }> {
    const search = options?.search
    const from_location_id = options?.from_location_id
    const to_location_id = options?.to_location_id
    const status = options?.status
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'created_at'
    const sortOrder = options?.sortOrder ?? 'desc'

    const where = {
      deleted_at: null,
      ...(from_location_id ? { from_location_id } : {}),
      ...(to_location_id ? { to_location_id } : {}),
      ...(status ? { status } : {}),
      ...(search ? { transfer_number: { contains: search } } : {})
    }

    const client = DatabaseEngine.getInstance().getClient()
    const total = await client.stockTransfer.count({ where })

    let orderBy: any = { created_at: 'desc' }
    if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    } else if (sortBy === 'transfer_number') {
      orderBy = { transfer_number: sortOrder }
    } else if (sortBy === 'status') {
      orderBy = { status: sortOrder }
    }

    const records = await client.stockTransfer.findMany({
      where,
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { select: { name: true } },
                attribute_values: { include: { attribute_key: { select: { name: true } } } }
              }
            }
          }
        }
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    const locationNameMap = await this.getLocationNames(records)

    const entities = records.map((record) => {
      const fromName = locationNameMap[record.from_location_id] ?? 'Unknown Location'
      const toName = locationNameMap[record.to_location_id] ?? 'Unknown Location'
      return TransferEntity.fromRecord(record, fromName, toName)
    })

    return {
      records: entities,
      total
    }
  }

  async findById(id: string): Promise<TransferEntity | null> {
    const client = DatabaseEngine.getInstance().getClient()
    const record = await client.stockTransfer.findFirst({
      where: { id, deleted_at: null },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { select: { name: true } },
                attribute_values: { include: { attribute_key: { select: { name: true } } } }
              }
            }
          }
        }
      }
    })

    if (!record) return null

    const locationNameMap = await this.getLocationNames([record])
    const fromName = locationNameMap[record.from_location_id] ?? 'Unknown Location'
    const toName = locationNameMap[record.to_location_id] ?? 'Unknown Location'

    return TransferEntity.fromRecord(record, fromName, toName)
  }

  async create(payload: StoreTransferPayload): Promise<TransferEntity> {
    const { from_location_id, to_location_id, items } = payload
    const client = DatabaseEngine.getInstance().getClient()

    // 1. Generate unique sequential transfer number
    const count = await client.stockTransfer.count()
    const transfer_number = `TRF-${10000 + count + 1}`

    // 2. Write pending transfer records
    const record = await client.stockTransfer.create({
      data: {
        transfer_number,
        status: 'PENDING',
        from_location_id,
        to_location_id,
        items: {
          create: items.map((item) => ({
            quantity: item.quantity,
            variant_id: item.variant_id
          }))
        }
      },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { select: { name: true } },
                attribute_values: { include: { attribute_key: { select: { name: true } } } }
              }
            }
          }
        }
      }
    })

    const locationNameMap = await this.getLocationNames([record])
    const fromName = locationNameMap[record.from_location_id] ?? 'Unknown Location'
    const toName = locationNameMap[record.to_location_id] ?? 'Unknown Location'

    return TransferEntity.fromRecord(record, fromName, toName)
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
  ): Promise<TransferEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    // Load the transfer log details first
    const transfer = await client.stockTransfer.findFirst({
      where: { id, deleted_at: null },
      include: { items: { include: { variant: { select: { sku: true, product: { select: { name: true } } } } } } }
    })

    if (!transfer) {
      throw new Error(`Transfer with ID ${id} was not found.`)
    }

    // Only process inventory changes on transition to COMPLETED
    if (status === 'COMPLETED' && transfer.status !== 'COMPLETED') {
      await client.$transaction(async (tx) => {
        // Double-entry validation and increments/decrements
        for (const item of transfer.items) {
          // A. Check source location stock
          const sourceStock = await tx.stockItem.findUnique({
            where: {
              variant_id_location_id: {
                variant_id: item.variant_id,
                location_id: transfer.from_location_id
              }
            }
          })

          const sourceQty = sourceStock?.quantity_on_hand ?? 0.0

          if (sourceQty < item.quantity) {
            const prodName = item.variant.product.name
            const sku = item.variant.sku
            throw new Error(
              `Insufficient stock for "${prodName}" (${sku}) at origin location. Current physical stock: ${sourceQty}, requested: ${item.quantity}.`
            )
          }

          // B. Deduct stock at source
          await tx.stockItem.update({
            where: {
              variant_id_location_id: {
                variant_id: item.variant_id,
                location_id: transfer.from_location_id
              }
            },
            data: {
              quantity_on_hand: sourceQty - item.quantity
            }
          })

          // C. Add stock at destination
          const destStock = await tx.stockItem.findUnique({
            where: {
              variant_id_location_id: {
                variant_id: item.variant_id,
                location_id: transfer.to_location_id
              }
            }
          })

          const destQty = destStock?.quantity_on_hand ?? 0.0

          await tx.stockItem.upsert({
            where: {
              variant_id_location_id: {
                variant_id: item.variant_id,
                location_id: transfer.to_location_id
              }
            },
            update: {
              quantity_on_hand: destQty + item.quantity
            },
            create: {
              variant_id: item.variant_id,
              location_id: transfer.to_location_id,
              quantity_on_hand: item.quantity,
              reorder_level: 0.0,
              reserved_stock: 0.0
            }
          })

          // D. Create origin TRANSFER_OUT movement audit
          await tx.stockMovement.create({
            data: {
              variant_id: item.variant_id,
              location_id: transfer.from_location_id,
              type: 'TRANSFER_OUT',
              quantity_change: -item.quantity,
              reference_id: transfer.id
            }
          })

          // E. Create destination TRANSFER_IN movement audit
          await tx.stockMovement.create({
            data: {
              variant_id: item.variant_id,
              location_id: transfer.to_location_id,
              type: 'TRANSFER_IN',
              quantity_change: item.quantity,
              reference_id: transfer.id
            }
          })
        }

        // F. Set status to COMPLETED
        await tx.stockTransfer.update({
          where: { id },
          data: { status: 'COMPLETED' }
        })
      })
    } else {
      // Just update status (e.g. PENDING -> IN_TRANSIT or CANCELLED)
      await client.stockTransfer.update({
        where: { id },
        data: { status }
      })
    }

    const updated = await this.findById(id)
    if (!updated) {
      throw new Error('Failed to retrieve updated transfer details.')
    }
    return updated
  }
}
