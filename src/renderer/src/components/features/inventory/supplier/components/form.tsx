import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { supplierFormSchema, type SupplierFormValues } from '@shared/supplier/schemas'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type SupplierFormProps = {
  formId: string
  defaultValues: SupplierFormValues
  onSubmit: (values: SupplierFormValues) => Promise<void>
  onCancel: () => void
  submitLabel: string
  isLoading: boolean
}

export function SupplierForm({
  formId,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel,
  isLoading
}: SupplierFormProps): React.ReactNode {
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues
  })

  return (
    <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="col-span-2">
              <FieldLabel htmlFor="supplier-name">Supplier Name</FieldLabel>
              <Input
                {...field}
                id="supplier-name"
                placeholder="e.g. Main Supply Co"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
                autoFocus
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="contact_name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-contact-name">Contact Person</FieldLabel>
              <Input
                {...field}
                id="supplier-contact-name"
                placeholder="e.g. John Smith"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-phone">Phone Number</FieldLabel>
              <Input
                {...field}
                id="supplier-phone"
                placeholder="e.g. +12345678"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-email">Email Address</FieldLabel>
              <Input
                {...field}
                id="supplier-email"
                type="email"
                placeholder="e.g. contact@mainsupply.com"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="payment_terms"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-payment-terms">Payment Terms</FieldLabel>
              <Input
                {...field}
                id="supplier-payment-terms"
                placeholder="e.g. Net 30, COD"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="lead_time_days"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-lead-time">Lead Time (Days)</FieldLabel>
              <Input
                id="supplier-lead-time"
                name={field.name}
                onBlur={field.onBlur}
                ref={field.ref}
                value={typeof field.value === 'number' ? field.value : ''}
                onChange={(e) => {
                  const val = e.target.value
                  field.onChange(val === '' ? null : Number(val))
                }}
                type="number"
                min="0"
                placeholder="e.g. 5"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="col-span-2">
              <FieldLabel htmlFor="supplier-address">Address</FieldLabel>
              <Input
                {...field}
                id="supplier-address"
                placeholder="e.g. 123 Main St, Suite 4B"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-end gap-2 border-t pt-4 mt-6">
        <Button type="button" variant="ghost" disabled={isLoading} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
