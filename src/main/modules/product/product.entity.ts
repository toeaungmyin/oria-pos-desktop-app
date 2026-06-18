import type {
  ProductDTO,
  ProductVariantDTO,
  ProductAttributeKeyDTO,
  ProductVariantAttributeValueDTO
} from '@shared/product/types'

// ─── Attribute Value ─────────────────────────────────────────────────────────

export type ProductVariantAttributeValueRecord = {
  id: string
  value: string
  variant_id: string
  attribute_key_id: string
  attribute_key?: { name: string }
  created_at: Date
  updated_at: Date
}

export class ProductVariantAttributeValueEntity {
  constructor(
    public readonly id: string,
    public readonly value: string,
    public readonly variant_id: string,
    public readonly attribute_key_id: string,
    public readonly key_name: string,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: ProductVariantAttributeValueRecord): ProductVariantAttributeValueEntity {
    return new ProductVariantAttributeValueEntity(
      record.id,
      record.value,
      record.variant_id,
      record.attribute_key_id,
      record.attribute_key?.name ?? '',
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): ProductVariantAttributeValueDTO {
    return {
      id: this.id,
      value: this.value,
      variant_id: this.variant_id,
      attribute_key_id: this.attribute_key_id,
      key_name: this.key_name,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString()
    }
  }
}

// ─── Attribute Key ────────────────────────────────────────────────────────────

export type ProductAttributeKeyRecord = {
  id: string
  name: string
  position: number
  product_id: string
  created_at: Date
  updated_at: Date
}

export class ProductAttributeKeyEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly position: number,
    public readonly product_id: string,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: ProductAttributeKeyRecord): ProductAttributeKeyEntity {
    return new ProductAttributeKeyEntity(
      record.id,
      record.name,
      record.position,
      record.product_id,
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): ProductAttributeKeyDTO {
    return {
      id: this.id,
      name: this.name,
      position: this.position,
      product_id: this.product_id,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString()
    }
  }
}

// ─── Product Variant ──────────────────────────────────────────────────────────

type ProductVariantRecord = {
  id: string
  product_id: string
  sku: string
  selling_price: number
  cost_price: number
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  attribute_values?: ProductVariantAttributeValueRecord[]
}

export class ProductVariantEntity {
  constructor(
    public readonly id: string,
    public readonly product_id: string,
    public readonly sku: string,
    public readonly selling_price: number,
    public readonly cost_price: number,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly attribute_values: ProductVariantAttributeValueEntity[] = []
  ) {}

  static fromRecord(record: ProductVariantRecord): ProductVariantEntity {
    const attribute_values = (record.attribute_values ?? []).map((av) =>
      ProductVariantAttributeValueEntity.fromRecord(av)
    )
    return new ProductVariantEntity(
      record.id,
      record.product_id,
      record.sku,
      record.selling_price,
      record.cost_price,
      record.deleted_at,
      record.created_at,
      record.updated_at,
      attribute_values
    )
  }

  toDTO(): ProductVariantDTO {
    return {
      id: this.id,
      product_id: this.product_id,
      sku: this.sku,
      selling_price: this.selling_price,
      cost_price: this.cost_price,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null,
      attribute_values: this.attribute_values.map((v) => v.toDTO())
    }
  }
}

// ─── Product ──────────────────────────────────────────────────────────────────

type ProductRecord = {
  id: string
  name: string
  description: string | null
  status: string
  tax_rate: number
  unit_of_measure: string
  category_id: string
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  category?: { name: string } | null
  variants?: ProductVariantRecord[]
  attribute_keys?: ProductAttributeKeyRecord[]
}

export class ProductEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly status: 'ACTIVE' | 'INACTIVE' | 'DRAFT',
    public readonly tax_rate: number,
    public readonly unit_of_measure: string,
    public readonly category_id: string,
    public readonly category_name: string | null,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date,
    public readonly variants: ProductVariantEntity[] = [],
    public readonly attribute_keys: ProductAttributeKeyEntity[] = []
  ) {}

  static fromRecord(record: ProductRecord): ProductEntity {
    const variants = (record.variants ?? []).map((v) => ProductVariantEntity.fromRecord(v))
    const attribute_keys = (record.attribute_keys ?? []).map((k) =>
      ProductAttributeKeyEntity.fromRecord(k)
    )
    return new ProductEntity(
      record.id,
      record.name,
      record.description,
      record.status as 'ACTIVE' | 'INACTIVE' | 'DRAFT',
      record.tax_rate,
      record.unit_of_measure,
      record.category_id,
      record.category?.name ?? null,
      record.deleted_at,
      record.created_at,
      record.updated_at,
      variants,
      attribute_keys
    )
  }

  toDTO(): ProductDTO {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      status: this.status,
      tax_rate: this.tax_rate,
      unit_of_measure: this.unit_of_measure,
      category_id: this.category_id,
      category_name: this.category_name,
      created_at: this.created_at.toISOString(),
      updated_at: this.updated_at.toISOString(),
      deleted_at: this.deleted_at?.toISOString() ?? null,
      variants: this.variants.map((v) => v.toDTO()),
      attribute_keys: this.attribute_keys.map((k) => k.toDTO())
    }
  }
}

// ─── Input types ──────────────────────────────────────────────────────────────

export type StoreProductVariantInput = {
  sku: string
  selling_price: number
  cost_price: number
  attribute_values: { key_id: string; value: string }[]
}

export type StoreProductInput = {
  name: string
  description?: string | null
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT'
  tax_rate: number
  unit_of_measure: string
  category_id: string
  attribute_keys: { name: string; position: number }[]
  variants: StoreProductVariantInput[]
}

export type UpdateProductVariantInput = {
  id?: string
  sku: string
  selling_price: number
  cost_price: number
  attribute_values: { key_id: string; value: string }[]
}

export type UpdateProductInput = {
  name?: string
  description?: string | null
  status?: 'ACTIVE' | 'INACTIVE' | 'DRAFT'
  tax_rate?: number
  unit_of_measure?: string
  category_id?: string
  attribute_keys?: { id?: string; name: string; position: number }[]
  variants?: UpdateProductVariantInput[]
}
