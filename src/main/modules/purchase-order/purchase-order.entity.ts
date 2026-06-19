import type { PurchaseOrderDTO, PurchaseOrderItemDTO } from '@shared/purchase-order/types'

type PurchaseOrderItemRecord = {
  id: string
  quantity_ordered: number
  quantity_received: number
  unit_cost: number
  total_cost: number
  variant_id: string
  variant: {
    sku: string
    product: {
      name: string
    }
    attribute_values?: {
      value: string
      attribute_key?: {
        name: string
      } | null
    }[]
  }
}

type PurchaseOrderRecord = {
  id: string
  order_number: string
  order_date: Date
  expected_date: Date | null
  status: string
  total_cost: number
  supplier_id: string
  created_at: Date
  updated_at: Date
  items?: PurchaseOrderItemRecord[]
}

export class PurchaseOrderEntity {
  constructor(
    public readonly id: string,
    public readonly order_number: string,
    public readonly order_date: Date,
    public readonly expected_date: Date | null,
    public readonly status: 'PENDING' | 'ORDERED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED',
    public readonly total_cost: number,
    public readonly supplier_id: string,
    public readonly supplier_name: string,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly items: PurchaseOrderItemDTO[] = []
  ) {}

  static fromRecord(
    record: PurchaseOrderRecord,
    supplierName: string
  ): PurchaseOrderEntity {
    const items = (record.items ?? []).map((item): PurchaseOrderItemDTO => {
      const attribute_summary = item.variant.attribute_values && item.variant.attribute_values.length > 0
        ? item.variant.attribute_values
            .map((av) => `${av.attribute_key?.name ?? ''}: ${av.value}`)
            .join(' / ')
        : null

      return {
        id: item.id,
        quantity_ordered: item.quantity_ordered,
        quantity_received: item.quantity_received,
        unit_cost: item.unit_cost,
        total_cost: item.total_cost,
        variant_id: item.variant_id,
        product_name: item.variant.product.name,
        sku: item.variant.sku,
        attribute_summary
      }
    })

    return new PurchaseOrderEntity(
      record.id,
      record.order_number,
      record.order_date,
      record.expected_date,
      record.status as any,
      record.total_cost,
      record.supplier_id,
      supplierName,
      record.created_at,
      record.updated_at,
      items
    )
  }

  toDTO(): PurchaseOrderDTO {
    return {
      id: this.id,
      order_number: this.order_number,
      order_date: this.order_date.toISOString(),
      expected_date: this.expected_date ? this.expected_date.toISOString() : null,
      status: this.status,
      total_cost: this.total_cost,
      supplier_id: this.supplier_id,
      supplier_name: this.supplier_name,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      items: this.items
    }
  }
}

export type StorePurchaseOrderInput = {
  supplier_id: string
  order_number: string
  expected_date?: Date | null
  items: {
    variant_id: string
    quantity_ordered: number
    unit_cost: number
  }[]
}
