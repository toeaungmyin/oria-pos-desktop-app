import { z } from 'zod'
import type { StoreProductPayload, UpdateProductPayload } from './types'

export const productIdSchema = z.object({
  id: z.uuid('Product ID must be a valid UUID.')
})

export const productNameFieldSchema = z
  .string()
  .trim()
  .min(2, 'Product name must be at least 2 characters.')
  .max(100, 'Product name must be at most 100 characters.')

export const productStatusFieldSchema = z.enum(['ACTIVE', 'INACTIVE', 'DRAFT'])

export const taxRateFieldSchema = z
  .number()
  .min(0, 'Tax rate cannot be negative.')
  .max(100, 'Tax rate cannot exceed 100%.')
  .default(0)

export const unitOfMeasureFieldSchema = z
  .string()
  .trim()
  .min(1, 'Unit of measure is required.')
  .max(20, 'Unit of measure must be at most 20 characters.')

export const categoryIdFieldSchema = z.uuid('Category ID must be a valid UUID.')

// ─── Attribute schemas ────────────────────────────────────────────────────────

export const variantAttributeValueSchema = z.object({
  key_id: z.string().min(1),
  value: z.string().trim().min(1, 'Attribute value cannot be empty.')
})

export const productAttributeKeyFormSchema = z.object({
  id: z.string().optional(), // present when editing an existing product
  name: z
    .string()
    .trim()
    .min(1, 'Attribute name is required.')
    .max(50, 'Attribute name must be at most 50 characters.'),
  position: z.number().int().default(0)
})

export type ProductAttributeKeyFormValues = z.infer<typeof productAttributeKeyFormSchema>

// ─── Variant schemas ──────────────────────────────────────────────────────────

export const productVariantSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required.'),
  selling_price: z
    .number()
    .int('Selling price must be an integer (in cents).')
    .min(0, 'Selling price cannot be negative.'),
  cost_price: z
    .number()
    .int('Cost price must be an integer (in cents).')
    .min(0, 'Cost price cannot be negative.'),
  attribute_values: z.array(variantAttributeValueSchema)
})

export const updateProductVariantSchema = z.object({
  id: z.uuid('Variant ID must be a valid UUID.').optional(),
  sku: z.string().trim().min(1, 'SKU is required.'),
  selling_price: z
    .number()
    .int('Selling price must be an integer (in cents).')
    .min(0, 'Selling price cannot be negative.'),
  cost_price: z
    .number()
    .int('Cost price must be an integer (in cents).')
    .min(0, 'Cost price cannot be negative.'),
  attribute_values: z.array(variantAttributeValueSchema)
})

// ─── Product schemas ──────────────────────────────────────────────────────────

export const storeProductSchema = z.object({
  name: productNameFieldSchema,
  description: z.string().trim().nullable().optional(),
  status: productStatusFieldSchema.default('ACTIVE'),
  tax_rate: taxRateFieldSchema,
  unit_of_measure: unitOfMeasureFieldSchema,
  category_id: categoryIdFieldSchema,
  attribute_keys: z.array(productAttributeKeyFormSchema).default([]),
  variants: z.array(productVariantSchema).min(1, 'At least one variant is required.')
})

export const updateProductSchema = z.object({
  id: z.uuid('Product ID must be a valid UUID.'),
  name: productNameFieldSchema.optional(),
  description: z.string().trim().nullable().optional(),
  status: productStatusFieldSchema.optional(),
  tax_rate: taxRateFieldSchema.optional(),
  unit_of_measure: unitOfMeasureFieldSchema.optional(),
  category_id: categoryIdFieldSchema.optional(),
  attribute_keys: z.array(productAttributeKeyFormSchema).optional(),
  variants: z.array(updateProductVariantSchema).optional()
})

// ─── Client-side form schemas ─────────────────────────────────────────────────

export const productVariantFormSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(1, 'SKU is required.'),
  selling_price: z.number().min(0, 'Selling price cannot be negative.'),
  cost_price: z.number().min(0, 'Cost price cannot be negative.'),
  attribute_values: z.array(
    z.object({
      key_id: z.string(),
      value: z.string().trim()
    })
  )
})

export type ProductVariantFormValues = z.infer<typeof productVariantFormSchema>

export const productFormSchema = z.object({
  name: productNameFieldSchema,
  description: z.string().trim().optional(),
  status: productStatusFieldSchema,
  tax_rate: z
    .number()
    .min(0, 'Tax rate cannot be negative.')
    .max(100, 'Tax rate cannot exceed 100%.'),
  unit_of_measure: unitOfMeasureFieldSchema,
  category_id: z.string().uuid('Please select a valid category.'),
  attribute_keys: z.array(
    z.object({
      id: z.string().optional(),
      name: z.string().trim().min(1),
      position: z.number().int()
    })
  ),
  variants: z.array(productVariantFormSchema).min(1, 'At least one variant must be defined.')
})

export type ProductFormValues = z.infer<typeof productFormSchema>

// ─── Payload mappers ──────────────────────────────────────────────────────────

export function mapProductFormToStorePayload(values: ProductFormValues): StoreProductPayload {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || null,
    status: values.status,
    tax_rate: values.tax_rate,
    unit_of_measure: values.unit_of_measure.trim(),
    category_id: values.category_id,
    attribute_keys: values.attribute_keys.map((k, i) => ({
      name: k.name.trim(),
      position: i
    })),
    variants: values.variants.map((v) => ({
      sku: v.sku.trim(),
      selling_price: Math.round(v.selling_price * 100),
      cost_price: Math.round(v.cost_price * 100),
      attribute_values: v.attribute_values
        .filter((av) => av.value.trim() !== '')
        .map((av) => ({ key_id: av.key_id, value: av.value.trim() }))
    }))
  }
}

export function mapProductFormToUpdatePayload(
  id: string,
  values: ProductFormValues
): UpdateProductPayload {
  return {
    id,
    name: values.name.trim(),
    description: values.description?.trim() || null,
    status: values.status,
    tax_rate: values.tax_rate,
    unit_of_measure: values.unit_of_measure.trim(),
    category_id: values.category_id,
    attribute_keys: values.attribute_keys.map((k, i) => ({
      id: k.id,
      name: k.name.trim(),
      position: i
    })),
    variants: values.variants.map((v) => ({
      id: v.id && z.string().uuid().safeParse(v.id).success ? v.id : undefined,
      sku: v.sku.trim(),
      selling_price: Math.round(v.selling_price * 100),
      cost_price: Math.round(v.cost_price * 100),
      attribute_values: v.attribute_values
        .filter((av) => av.value.trim() !== '')
        .map((av) => ({ key_id: av.key_id, value: av.value.trim() }))
    }))
  }
}
