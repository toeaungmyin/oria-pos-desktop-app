import type { StockTransferDTO, StockTransferItemDTO } from '@shared/transfer/types'

type TransferItemRecord = {
  id: string
  quantity: number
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

type TransferRecord = {
  id: string
  transfer_number: string
  status: string
  from_location_id: string
  to_location_id: string
  created_at: Date
  updated_at: Date
  items?: TransferItemRecord[]
}

export class TransferEntity {
  constructor(
    public readonly id: string,
    public readonly transfer_number: string,
    public readonly status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED',
    public readonly from_location_id: string,
    public readonly from_location_name: string,
    public readonly to_location_id: string,
    public readonly to_location_name: string,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly items: StockTransferItemDTO[] = []
  ) {}

  static fromRecord(
    record: TransferRecord,
    fromLocationName: string,
    toLocationName: string
  ): TransferEntity {
    const items = (record.items ?? []).map((item): StockTransferItemDTO => {
      const attribute_summary = item.variant.attribute_values && item.variant.attribute_values.length > 0
        ? item.variant.attribute_values
            .map((av) => `${av.attribute_key?.name ?? ''}: ${av.value}`)
            .join(' / ')
        : null

      return {
        id: item.id,
        quantity: item.quantity,
        variant_id: item.variant_id,
        product_name: item.variant.product.name,
        sku: item.variant.sku,
        attribute_summary
      }
    })

    return new TransferEntity(
      record.id,
      record.transfer_number,
      record.status as any,
      record.from_location_id,
      fromLocationName,
      record.to_location_id,
      toLocationName,
      record.created_at,
      record.updated_at,
      items
    )
  }

  toDTO(): StockTransferDTO {
    return {
      id: this.id,
      transfer_number: this.transfer_number,
      status: this.status,
      from_location_id: this.from_location_id,
      from_location_name: this.from_location_name,
      to_location_id: this.to_location_id,
      to_location_name: this.to_location_name,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      items: this.items
    }
  }
}
