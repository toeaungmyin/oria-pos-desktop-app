import type { PurchaseOrderIndexPayload } from '@shared/purchase-order/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import {
  PurchaseOrderEntity,
  type StorePurchaseOrderInput
} from './purchase-order.entity'

const activePoFilter = { deleted_at: null } as const

const itemsInclude = {
  items: {
    where: { deleted_at: null },
    include: {
      variant: {
        include: {
          product: true,
          attribute_values: {
            include: {
              attribute_key: true
            }
          }
        }
      }
    }
  }
} as const

export interface IPurchaseOrderRepository {
  findAll(options?: PurchaseOrderIndexPayload): Promise<{ records: PurchaseOrderEntity[]; total: number }>
  findById(id: string): Promise<PurchaseOrderEntity | null>
  findByOrderNumber(orderNumber: string): Promise<PurchaseOrderEntity | null>
  create(input: StorePurchaseOrderInput): Promise<PurchaseOrderEntity>
  updateStatus(id: string, status: 'PENDING' | 'ORDERED' | 'CANCELLED'): Promise<PurchaseOrderEntity>
  delete(id: string): Promise<void>
  getNextSequenceNumber(year: number): Promise<number>
  receiveItems(
    id: string,
    locationId: string,
    items: { variant_id: string; quantity_received: number }[]
  ): Promise<PurchaseOrderEntity>
}

export class PrismaPurchaseOrderRepository implements IPurchaseOrderRepository {
  async findAll(
    options?: PurchaseOrderIndexPayload
  ): Promise<{ records: PurchaseOrderEntity[]; total: number }> {
    const search = options?.search
    const supplierId = options?.supplier_id
    const status = options?.status
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'created_at'
    const sortOrder = options?.sortOrder ?? 'desc'

    const where = {
      ...activePoFilter,
      ...(status ? { status } : {}),
      ...(supplierId ? { supplier_id: supplierId } : {}),
      ...(search
        ? {
            OR: [
              { order_number: { contains: search } },
              { supplier: { name: { contains: search } } }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.purchaseOrder.count({ where })

    let orderBy: any = { created_at: 'desc' }
    if (sortBy === 'order_number') {
      orderBy = { order_number: sortOrder }
    } else if (sortBy === 'order_date') {
      orderBy = { order_date: sortOrder }
    } else if (sortBy === 'expected_date') {
      orderBy = { expected_date: sortOrder }
    } else if (sortBy === 'status') {
      orderBy = { status: sortOrder }
    } else if (sortBy === 'total_cost') {
      orderBy = { total_cost: sortOrder }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    }

    const records = await client.purchaseOrder.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        supplier: { select: { name: true } },
        ...itemsInclude
      }
    })

    return {
      records: records.map((record) =>
        PurchaseOrderEntity.fromRecord(record as any, record.supplier.name)
      ),
      total
    }
  }

  async findById(id: string): Promise<PurchaseOrderEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .purchaseOrder.findFirst({
        where: { id, ...activePoFilter },
        include: {
          supplier: { select: { name: true } },
          ...itemsInclude
        }
      })

    return record ? PurchaseOrderEntity.fromRecord(record as any, record.supplier.name) : null
  }

  async findByOrderNumber(orderNumber: string): Promise<PurchaseOrderEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .purchaseOrder.findFirst({
        where: { order_number: orderNumber, ...activePoFilter },
        include: {
          supplier: { select: { name: true } },
          ...itemsInclude
        }
      })

    return record ? PurchaseOrderEntity.fromRecord(record as any, record.supplier.name) : null
  }

  async create(input: StorePurchaseOrderInput): Promise<PurchaseOrderEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    // Calculate total cost of purchase order
    const totalCost = input.items.reduce(
      (sum, item) => sum + Math.round(item.quantity_ordered * item.unit_cost),
      0
    )

    const record = await client.$transaction(async (tx) => {
      // 1. Create Purchase Order
      const po = await tx.purchaseOrder.create({
        data: {
          order_number: input.order_number.trim(),
          expected_date: input.expected_date ? new Date(input.expected_date) : null,
          supplier_id: input.supplier_id,
          total_cost: totalCost,
          status: 'PENDING'
        }
      })

      // 2. Create Items
      for (const item of input.items) {
        await tx.purchaseOrderItem.create({
          data: {
            purchase_order_id: po.id,
            variant_id: item.variant_id,
            quantity_ordered: item.quantity_ordered,
            quantity_received: 0,
            unit_cost: item.unit_cost,
            total_cost: Math.round(item.quantity_ordered * item.unit_cost)
          }
        })
      }

      return po
    })

    // Fetch full created order details
    const fullPO = await this.findById(record.id)
    if (!fullPO) {
      throw new Error('Failed to retrieve newly created Purchase Order.')
    }

    return fullPO
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'ORDERED' | 'CANCELLED'
  ): Promise<PurchaseOrderEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    await client.purchaseOrder.update({
      where: { id },
      data: { status }
    })

    const fullPO = await this.findById(id)
    if (!fullPO) {
      throw new Error('Failed to retrieve updated Purchase Order.')
    }
    return fullPO
  }

  async delete(id: string): Promise<void> {
    const client = DatabaseEngine.getInstance().getClient()

    await client.$transaction(async (tx) => {
      const now = new Date()
      // Soft delete header
      await tx.purchaseOrder.update({
        where: { id },
        data: { deleted_at: now }
      })
      // Soft delete items
      await tx.purchaseOrderItem.updateMany({
        where: { purchase_order_id: id },
        data: { deleted_at: now }
      })
    })
  }

  async getNextSequenceNumber(year: number): Promise<number> {
    const client = DatabaseEngine.getInstance().getClient()
    
    // Count orders created in the specified year (using date range filters)
    const startDate = new Date(year, 0, 1)
    const endDate = new Date(year + 1, 0, 1)

    const count = await client.purchaseOrder.count({
      where: {
        created_at: {
          gte: startDate,
          lt: endDate
        }
      }
    })

    return count + 1
  }

  async receiveItems(
    id: string,
    locationId: string,
    itemsToReceive: { variant_id: string; quantity_received: number }[]
  ): Promise<PurchaseOrderEntity> {
    const client = DatabaseEngine.getInstance().getClient()

    await client.$transaction(async (tx) => {
      // 1. Process each item receipt
      for (const item of itemsToReceive) {
        // Find corresponding Purchase Order Item line
        const poLine = await tx.purchaseOrderItem.findFirst({
          where: {
            purchase_order_id: id,
            variant_id: item.variant_id,
            deleted_at: null
          }
        })

        if (!poLine) {
          throw new Error(`Item variant ${item.variant_id} is not part of this Purchase Order.`)
        }

        // Increment quantity_received on the line
        await tx.purchaseOrderItem.update({
          where: { id: poLine.id },
          data: {
            quantity_received: {
              increment: item.quantity_received
            }
          }
        })

        // Upsert Stock Item for this variant at this location
        const stockItem = await tx.stockItem.findUnique({
          where: {
            variant_id_location_id: {
              variant_id: item.variant_id,
              location_id: locationId
            }
          }
        })

        if (stockItem) {
          await tx.stockItem.update({
            where: {
              variant_id_location_id: {
                variant_id: item.variant_id,
                location_id: locationId
              }
            },
            data: {
              quantity_on_hand: {
                increment: item.quantity_received
              }
            }
          })
        } else {
          await tx.stockItem.create({
            data: {
              variant_id: item.variant_id,
              location_id: locationId,
              quantity_on_hand: item.quantity_received,
              reserved_stock: 0,
              reorder_level: 0
            }
          })
        }

        // Create Stock Movement log (PURCHASE type)
        await tx.stockMovement.create({
          data: {
            type: 'PURCHASE',
            quantity_change: item.quantity_received,
            variant_id: item.variant_id,
            location_id: locationId,
            reference_id: id,
            purchase_order_id: id
          }
        })
      }

      // 2. Fetch all items on the PO to determine status
      const allPoLines = await tx.purchaseOrderItem.findMany({
        where: {
          purchase_order_id: id,
          deleted_at: null
        }
      })

      // Calculate status
      let allFullyReceived = true
      let anyReceived = false

      for (const line of allPoLines) {
        if (line.quantity_received < line.quantity_ordered) {
          allFullyReceived = false
        }
        if (line.quantity_received > 0) {
          anyReceived = true
        }
      }

      const newStatus = allFullyReceived
        ? 'RECEIVED'
        : anyReceived
          ? 'PARTIAL'
          : 'ORDERED' // Keep as ordered if somehow quantities received are 0

      // 3. Update overall PO status
      await tx.purchaseOrder.update({
        where: { id },
        data: { status: newStatus }
      })
    })

    const fullPO = await this.findById(id)
    if (!fullPO) {
      throw new Error('Failed to retrieve updated Purchase Order.')
    }
    return fullPO
  }
}
