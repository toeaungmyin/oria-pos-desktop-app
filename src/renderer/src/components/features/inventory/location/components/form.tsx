import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { locationFormSchema, type LocationFormValues } from '@shared/location/schemas'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

type LocationFormProps = {
  formId: string
  defaultValues: LocationFormValues
  onSubmit: (values: LocationFormValues) => Promise<void>
  onCancel: () => void
  submitLabel: string
  isLoading: boolean
}

export function LocationForm({
  formId,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel,
  isLoading
}: LocationFormProps): React.ReactNode {
  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    defaultValues
  })

  return (
    <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup className="grid grid-cols-1 gap-4">
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="location-name">Location Name</FieldLabel>
              <Input
                {...field}
                id="location-name"
                placeholder="e.g. Main Warehouse"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
                autoFocus
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="location-address">Address</FieldLabel>
              <Input
                {...field}
                id="location-address"
                placeholder="e.g. 123 Main St, Yangon"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="is_warehouse"
          control={form.control}
          render={({ field }) => (
            <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
              <div className="space-y-0.5">
                <FieldLabel htmlFor="location-type" className="text-base">
                  Warehouse Location
                </FieldLabel>
                <div className="text-[0.8rem] text-muted-foreground">
                  Specify if this location functions primarily as a warehouse or holding storage.
                </div>
              </div>
              <Switch
                id="location-type"
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={isLoading}
              />
            </div>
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
