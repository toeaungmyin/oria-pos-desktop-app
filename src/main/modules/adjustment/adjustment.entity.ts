import type { StockAdjustmentDTO } from '@shared/adjustment/types'

type AdjustmentRecord = {
  id: string
  quantity_change: number
  reason: string
  approved_by: string | null
  timestamp: Date
  location_id: string
  variant: {
    id: string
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

export class AdjustmentEntity {
  constructor(
    public readonly id: string,
    public readonly quantity_change: number,
    public readonly reason: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS',
    public readonly approved_by: string | null,
    public readonly timestamp: Date,
    public readonly location_id: string,
    public readonly location_name: string,
    public readonly variant_id: string,
    public readonly product_name: string,
    public readonly sku: string,
    public readonly attribute_summary: string | null
  ) {}

  static fromRecord(record: AdjustmentRecord, locationName: string): AdjustmentEntity {
    const attribute_summary = record.variant.attribute_values && record.variant.attribute_values.length > 0
      ? record.variant.attribute_values
          .map((av) => `${av.attribute_key?.name ?? ''}: ${av.value}`)
          .join(' / ')
      : null

    return new AdjustmentEntity(
      record.id,
      record.quantity_change,
      record.reason as 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS',
      record.approved_by,
      record.timestamp,
      record.location_id,
      locationName,
      record.variant.id,
      record.variant.product.name,
      record.variant.sku,
      attribute_summary
    )
  }

  toDTO(): StockAdjustmentDTO {
    return {
      id: this.id,
      quantity_change: this.quantity_change,
      reason: this.reason,
      approved_by: this.approved_by,
      timestamp: this.timestamp.toISOString(),
      location_id: this.location_id,
      location_name: this.location_name,
      variant_id: this.variant_id,
      product_name: this.product_name,
      sku: this.sku,
      attribute_summary: this.attribute_summary
    }
  }
}
