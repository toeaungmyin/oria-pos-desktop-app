import { z } from 'zod'
import type {
  StoreSupplierPayload,
  UpdateSupplierPayload,
  SupplierDTO,
  SupplierIndexPayload,
  PaginatedSuppliers
} from '@shared/supplier/types'
import {
  storeSupplierSchema,
  updateSupplierSchema
} from '@shared/supplier/schemas'
import type { ISupplierRepository } from './supplier.repository'

const supplierIdSchema = z.object({
  id: z.string().uuid('Supplier ID must be a valid UUID.')
})

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class SupplierNotFoundError extends Error {
  constructor(id: string) {
    super(`Supplier with id ${id} was not found.`)
    this.name = 'SupplierNotFoundError'
  }
}

export class SupplierNameAlreadyExistsError extends Error {
  constructor(name: string) {
    super(`A supplier with name "${name}" already exists.`)
    this.name = 'SupplierNameAlreadyExistsError'
  }
}

export class SupplierHasActivePurchaseOrdersError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SupplierHasActivePurchaseOrdersError'
  }
}

export class SupplierService {
  constructor(private readonly supplierRepository: ISupplierRepository) {}

  async index(payload?: SupplierIndexPayload): Promise<PaginatedSuppliers> {
    const { records, total } = await this.supplierRepository.findAll(payload)
    const dtos = records.map((sup) => sup.toDTO())
    return {
      suppliers: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<SupplierDTO> {
    const parsed = this.parse(supplierIdSchema, { id })
    const supplier = await this.supplierRepository.findById(parsed.id)

    if (!supplier) {
      throw new SupplierNotFoundError(parsed.id)
    }

    return supplier.toDTO()
  }

  async store(payload: StoreSupplierPayload): Promise<SupplierDTO> {
    const input = this.parse(storeSupplierSchema, payload)
    const name = input.name.trim()

    // Check for duplicate name
    const existing = await this.supplierRepository.findByName(name)
    if (existing) {
      throw new SupplierNameAlreadyExistsError(name)
    }

    const supplier = await this.supplierRepository.create({
      name,
      contact_name: input.contact_name,
      email: input.email,
      phone: input.phone,
      address: input.address,
      payment_terms: input.payment_terms,
      lead_time_days: input.lead_time_days
    })

    return supplier.toDTO()
  }

  async update(payload: UpdateSupplierPayload): Promise<SupplierDTO> {
    const input = this.parse(updateSupplierSchema, payload)
    const existing = await this.supplierRepository.findById(input.id)

    if (!existing) {
      throw new SupplierNotFoundError(input.id)
    }

    // Check for duplicate name if name is changing
    if (input.name !== undefined) {
      const name = input.name.trim()
      const nameOwner = await this.supplierRepository.findByName(name)
      if (nameOwner && nameOwner.id !== input.id) {
        throw new SupplierNameAlreadyExistsError(name)
      }
    }

    const supplier = await this.supplierRepository.update(input.id, {
      name: input.name,
      contact_name: input.contact_name,
      email: input.email,
      phone: input.phone,
      address: input.address,
      payment_terms: input.payment_terms,
      lead_time_days: input.lead_time_days
    })

    return supplier.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsed = this.parse(supplierIdSchema, { id })
    const existing = await this.supplierRepository.findById(parsed.id)

    if (!existing) {
      throw new SupplierNotFoundError(parsed.id)
    }

    // Safety Guardrail: Block deletion if there are active Purchase Orders associated with the Supplier.
    const hasActivePO = await this.supplierRepository.hasActivePurchaseOrders(parsed.id)
    if (hasActivePO) {
      throw new SupplierHasActivePurchaseOrdersError(
        'Cannot delete supplier because it is associated with active Purchase Orders.'
      )
    }

    await this.supplierRepository.delete(parsed.id)
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ValidationError(message)
    }

    return result.data
  }
}
