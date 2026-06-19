import type { SupplierIndexPayload } from '@shared/supplier/types'
import { DatabaseEngine } from '../../core/DatabaseEngine'
import {
  SupplierEntity,
  type StoreSupplierInput,
  type UpdateSupplierInput
} from './supplier.entity'

const activeSupplierFilter = { deleted_at: null } as const

export interface ISupplierRepository {
  findAll(options?: SupplierIndexPayload): Promise<{ records: SupplierEntity[]; total: number }>
  findById(id: string): Promise<SupplierEntity | null>
  findByName(name: string): Promise<SupplierEntity | null>
  create(input: StoreSupplierInput): Promise<SupplierEntity>
  update(id: string, input: UpdateSupplierInput): Promise<SupplierEntity>
  delete(id: string): Promise<void>
  hasActivePurchaseOrders(id: string): Promise<boolean>
}

export class PrismaSupplierRepository implements ISupplierRepository {
  async findAll(
    options?: SupplierIndexPayload
  ): Promise<{ records: SupplierEntity[]; total: number }> {
    const search = options?.search
    const page = options?.page ?? 1
    const pageSize = options?.pageSize ?? 10
    const sortBy = options?.sortBy ?? 'name'
    const sortOrder = options?.sortOrder ?? 'asc'

    const where = {
      ...activeSupplierFilter,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { contact_name: { contains: search } },
              { email: { contains: search } },
              { phone: { contains: search } }
            ]
          }
        : {})
    }

    const client = DatabaseEngine.getInstance().getClient()

    const total = await client.supplier.count({ where })

    let orderBy: any = { name: 'asc' }
    if (sortBy === 'name') {
      orderBy = { name: sortOrder }
    } else if (sortBy === 'contact_name') {
      orderBy = { contact_name: sortOrder }
    } else if (sortBy === 'email') {
      orderBy = { email: sortOrder }
    } else if (sortBy === 'phone') {
      orderBy = { phone: sortOrder }
    } else if (sortBy === 'lead_time_days') {
      orderBy = { lead_time_days: sortOrder }
    } else if (sortBy === 'created_at') {
      orderBy = { created_at: sortOrder }
    }

    const records = await client.supplier.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize
    })

    return {
      records: records.map((record) => SupplierEntity.fromRecord(record)),
      total
    }
  }

  async findById(id: string): Promise<SupplierEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .supplier.findFirst({
        where: { id, ...activeSupplierFilter }
      })

    return record ? SupplierEntity.fromRecord(record) : null
  }

  async findByName(name: string): Promise<SupplierEntity | null> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .supplier.findFirst({
        where: {
          name: { equals: name },
          ...activeSupplierFilter
        }
      })

    return record ? SupplierEntity.fromRecord(record) : null
  }

  async create(input: StoreSupplierInput): Promise<SupplierEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .supplier.create({
        data: {
          name: input.name.trim(),
          contact_name: input.contact_name || null,
          email: input.email || null,
          phone: input.phone || null,
          address: input.address || null,
          payment_terms: input.payment_terms || null,
          lead_time_days: input.lead_time_days ?? null
        }
      })

    return SupplierEntity.fromRecord(record)
  }

  async update(id: string, input: UpdateSupplierInput): Promise<SupplierEntity> {
    const record = await DatabaseEngine.getInstance()
      .getClient()
      .supplier.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.contact_name !== undefined ? { contact_name: input.contact_name } : {}),
          ...(input.email !== undefined ? { email: input.email } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.address !== undefined ? { address: input.address } : {}),
          ...(input.payment_terms !== undefined ? { payment_terms: input.payment_terms } : {}),
          ...(input.lead_time_days !== undefined ? { lead_time_days: input.lead_time_days } : {})
        }
      })

    return SupplierEntity.fromRecord(record)
  }

  async delete(id: string): Promise<void> {
    await DatabaseEngine.getInstance()
      .getClient()
      .supplier.update({
        where: { id },
        data: { deleted_at: new Date() }
      })
  }

  async hasActivePurchaseOrders(id: string): Promise<boolean> {
    const count = await DatabaseEngine.getInstance()
      .getClient()
      .purchaseOrder.count({
        where: {
          supplier_id: id,
          deleted_at: null
        }
      })
    return count > 0
  }
}
