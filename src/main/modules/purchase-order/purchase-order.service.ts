import { z } from 'zod'
import type {
  StorePurchaseOrderPayload,
  UpdatePurchaseOrderStatusPayload,
  ReceivePurchaseOrderItemsPayload,
  PurchaseOrderDTO,
  PurchaseOrderIndexPayload,
  PaginatedPurchaseOrders
} from '@shared/purchase-order/types'
import {
  storePurchaseOrderSchema,
  updatePurchaseOrderStatusSchema,
  receivePurchaseOrderItemsSchema,
  purchaseOrderIdSchema
} from '@shared/purchase-order/schemas'
import type { IPurchaseOrderRepository } from './purchase-order.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class PurchaseOrderNotFoundError extends Error {
  constructor(id: string) {
    super(`Purchase Order with id ${id} was not found.`)
    this.name = 'PurchaseOrderNotFoundError'
  }
}

export class OrderNumberAlreadyExistsError extends Error {
  constructor(orderNumber: string) {
    super(`Purchase Order number "${orderNumber}" already exists.`)
    this.name = 'OrderNumberAlreadyExistsError'
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidStatusTransitionError'
  }
}

export class PurchaseOrderService {
  constructor(private readonly poRepository: IPurchaseOrderRepository) {}

  async index(payload?: PurchaseOrderIndexPayload): Promise<PaginatedPurchaseOrders> {
    const { records, total } = await this.poRepository.findAll(payload)
    const dtos = records.map((po) => po.toDTO())
    return {
      records: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<PurchaseOrderDTO> {
    const parsed = this.parse(purchaseOrderIdSchema, { id })
    const po = await this.poRepository.findById(parsed.id)

    if (!po) {
      throw new PurchaseOrderNotFoundError(parsed.id)
    }

    return po.toDTO()
  }

  async store(payload: StorePurchaseOrderPayload): Promise<PurchaseOrderDTO> {
    const input = this.parse(storePurchaseOrderSchema, payload)

    let orderNumber = input.order_number?.trim()

    // 1. Auto-generate sequential order number if not provided
    if (!orderNumber) {
      const year = new Date().getFullYear()
      const seq = await this.poRepository.getNextSequenceNumber(year)
      const paddedNumber = String(seq).padStart(4, '0') // Keeping 4 digits unless it exceeds 9999
      orderNumber = `PO-${year}-${paddedNumber}`
    }

    // 2. Validate uniqueness of order number
    const existing = await this.poRepository.findByOrderNumber(orderNumber)
    if (existing) {
      throw new OrderNumberAlreadyExistsError(orderNumber)
    }

    const po = await this.poRepository.create({
      supplier_id: input.supplier_id,
      order_number: orderNumber,
      expected_date: input.expected_date ? new Date(input.expected_date) : null,
      items: input.items
    })

    return po.toDTO()
  }

  async updateStatus(payload: UpdatePurchaseOrderStatusPayload): Promise<PurchaseOrderDTO> {
    const input = this.parse(updatePurchaseOrderStatusSchema, payload)
    const existing = await this.poRepository.findById(input.id)

    if (!existing) {
      throw new PurchaseOrderNotFoundError(input.id)
    }

    // Enforce status flow state machine
    if (existing.status === 'RECEIVED' || existing.status === 'PARTIAL') {
      throw new InvalidStatusTransitionError(
        `Cannot change status of a purchase order that has already received stock items (Status: ${existing.status}).`
      )
    }

    if (input.status === 'PENDING' && existing.status !== 'PENDING') {
      throw new InvalidStatusTransitionError('Cannot revert active purchase order back to Pending status.')
    }

    const po = await this.poRepository.updateStatus(input.id, input.status)
    return po.toDTO()
  }

  async receiveItems(payload: ReceivePurchaseOrderItemsPayload): Promise<PurchaseOrderDTO> {
    const input = this.parse(receivePurchaseOrderItemsSchema, payload)
    const existing = await this.poRepository.findById(input.id)

    if (!existing) {
      throw new PurchaseOrderNotFoundError(input.id)
    }

    // Verify PO is in an order state where items can be physically received
    if (existing.status !== 'ORDERED' && existing.status !== 'PARTIAL') {
      throw new InvalidStatusTransitionError(
        `Cannot receive items for a purchase order in "${existing.status}" status. The order must first be marked as Ordered.`
      )
    }

    // Verify received quantities do not exceed outstanding ordered quantities (optional sanity validation, or let it slide if over-receiving is allowed).
    // Let's validate that the items are actually part of the order.
    for (const rxItem of input.items) {
      const orderLine = existing.items.find((line) => line.variant_id === rxItem.variant_id)
      if (!orderLine) {
        throw new ValidationError(`Variant ${rxItem.variant_id} is not part of this purchase order.`)
      }

      const remaining = orderLine.quantity_ordered - orderLine.quantity_received
      if (rxItem.quantity_received > remaining + 0.0001) {
        // Warning or error for over-receiving, let's restrict to prevent errors
        throw new ValidationError(
          `Cannot receive ${rxItem.quantity_received} units of product "${orderLine.product_name}". Only ${remaining} units are outstanding.`
        )
      }
    }

    const po = await this.poRepository.receiveItems(input.id, input.location_id, input.items)
    return po.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsed = this.parse(purchaseOrderIdSchema, { id })
    const existing = await this.poRepository.findById(parsed.id)

    if (!existing) {
      throw new PurchaseOrderNotFoundError(parsed.id)
    }

    // Deletion is only allowed if PO is Pending (Draft) or Cancelled
    if (existing.status !== 'PENDING' && existing.status !== 'CANCELLED') {
      throw new InvalidStatusTransitionError(
        `Cannot delete a purchase order in "${existing.status}" status. You can only delete Pending draft or Cancelled orders.`
      )
    }

    await this.poRepository.delete(parsed.id)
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
