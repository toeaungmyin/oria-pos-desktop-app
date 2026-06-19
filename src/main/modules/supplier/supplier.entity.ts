import type { SupplierDTO } from '@shared/supplier/types'

type SupplierRecord = {
  id: string
  name: string
  contact_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  payment_terms: string | null
  lead_time_days: number | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
}

/** Domain supplier model detached from Prisma structures. */
export class SupplierEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly contact_name: string | null,
    public readonly email: string | null,
    public readonly phone: string | null,
    public readonly address: string | null,
    public readonly payment_terms: string | null,
    public readonly lead_time_days: number | null,
    public readonly deleted_at: Date | null,
    public readonly created_at: Date,
    public readonly updated_at: Date
  ) {}

  static fromRecord(record: SupplierRecord): SupplierEntity {
    return new SupplierEntity(
      record.id,
      record.name,
      record.contact_name,
      record.email,
      record.phone,
      record.address,
      record.payment_terms,
      record.lead_time_days,
      record.deleted_at,
      record.created_at,
      record.updated_at
    )
  }

  toDTO(): SupplierDTO {
    return {
      id: this.id,
      name: this.name,
      contact_name: this.contact_name,
      email: this.email,
      phone: this.phone,
      address: this.address,
      payment_terms: this.payment_terms,
      lead_time_days: this.lead_time_days,
      created_at: this.created_at.toISOString()
    }
  }
}

export type StoreSupplierInput = {
  name: string
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  payment_terms?: string | null
  lead_time_days?: number | null
}

export type UpdateSupplierInput = {
  name?: string
  contact_name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  payment_terms?: string | null
  lead_time_days?: number | null
}
