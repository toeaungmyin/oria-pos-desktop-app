import type { StockItemDTO } from '@shared/stock/types'

type StockVariantAttributeValue = {
  value: string
  attribute_key?: {
    name: string
  } | null
}

type StockVariantRecord = {
  id: string
  sku: string
  product: {
    name: string
  }
  attribute_values?: StockVariantAttributeValue[]
  stocks?: {
    location_id: string
    quantity_on_hand: number
    reorder_level: number
    reserved_stock: number
    created_at: Date
    updated_at: Date
  }[]
}

export class StockEntity {
  constructor(
    public readonly variant_id: string,
    public readonly location_id: string,
    public readonly quantity_on_hand: number,
    public readonly reorder_level: number,
    public readonly reserved_stock: number,
    public readonly product_name: string,
    public readonly sku: string,
    public readonly attribute_summary: string | null,
    public readonly created_at: Date | null,
    public readonly updated_at: Date | null
  ) {}

  static fromRecord(variant: StockVariantRecord, locationId: string): StockEntity {
    // Find the specific stock item for this location, or default to 0 (on-demand fallback)
    const stock = variant.stocks?.find((s) => s.location_id === locationId)

    // Build attribute summary (e.g. "Size: M / Color: Blue")
    const attribute_summary = variant.attribute_values && variant.attribute_values.length > 0
      ? variant.attribute_values
          .map((av) => `${av.attribute_key?.name ?? ''}: ${av.value}`)
          .join(' / ')
      : null

    return new StockEntity(
      variant.id,
      locationId,
      stock?.quantity_on_hand ?? 0.0,
      stock?.reorder_level ?? 0.0,
      stock?.reserved_stock ?? 0.0,
      variant.product.name,
      variant.sku,
      attribute_summary,
      stock?.created_at ?? null,
      stock?.updated_at ?? null
    )
  }

  toDTO(): StockItemDTO {
    return {
      variant_id: this.variant_id,
      location_id: this.location_id,
      quantity_on_hand: this.quantity_on_hand,
      reorder_level: this.reorder_level,
      reserved_stock: this.reserved_stock,
      product_name: this.product_name,
      sku: this.sku,
      attribute_summary: this.attribute_summary,
      created_at: this.created_at?.toISOString() ?? null,
      updated_at: this.updated_at?.toISOString() ?? null
    }
  }
}
