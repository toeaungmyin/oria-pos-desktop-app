import * as React from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { productVariantFormSchema, type ProductVariantFormValues } from '@shared/product/schemas'

import { useSettingsStore } from '@/stores/settings-store'

type AttributeKeyStub = {
  id: string
  name: string
}

type VariantFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ProductVariantFormValues) => void
  defaultValues?: Partial<ProductVariantFormValues>
  attributeKeys: AttributeKeyStub[]
  isEditing?: boolean
}

export function VariantFormDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  attributeKeys,
  isEditing = false
}: VariantFormDialogProps): React.ReactNode {
  const settings = useSettingsStore((state) => state.settings)
  const currencyCode = settings?.currency ?? 'MMK'

  const buildDefaults = React.useCallback(
    (base?: Partial<ProductVariantFormValues>): ProductVariantFormValues => {
      const existing = base?.attribute_values ?? []
      const merged = attributeKeys.map((key) => {
        const found = existing.find((av) => av.key_id === key.id)
        return { key_id: key.id, value: found?.value ?? '' }
      })
      return {
        id: base?.id ?? '',
        sku: base?.sku ?? '',
        selling_price: base?.selling_price ?? 0,
        cost_price: base?.cost_price ?? 0,
        attribute_values: merged
      }
    },
    [attributeKeys]
  )

  const form = useForm<ProductVariantFormValues>({
    resolver: zodResolver(productVariantFormSchema),
    defaultValues: buildDefaults(defaultValues)
  })

  React.useEffect(() => {
    if (open) {
      form.reset(buildDefaults(defaultValues))
    }
  }, [open, defaultValues, buildDefaults, form])

  const handleFormSubmit = (values: ProductVariantFormValues): void => {
    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit variant' : 'Add variant'}</DialogTitle>
          <DialogDescription>
            Configure variant details. Price/cost values should be entered in standard decimal
            formats.
          </DialogDescription>
        </DialogHeader>

        <form
          id="variant-form"
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="space-y-4"
          noValidate
        >
          <FieldGroup className="grid grid-cols-1 gap-4">
            <Controller
              name="sku"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="variant-sku">SKU / Stock keeping unit</FieldLabel>
                  <Input
                    {...field}
                    id="variant-sku"
                    placeholder="e.g. TSHIRT-BLK-MD"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            {/* Dynamic attribute fields */}
            {attributeKeys.map((key, ki) => (
              <Controller
                key={key.id}
                name={`attribute_values.${ki}.value`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`attr-${key.id}`}>{key.name}</FieldLabel>
                    <Input
                      {...field}
                      id={`attr-${key.id}`}
                      placeholder={`e.g. ${key.name === 'Size' ? 'XL' : key.name === 'Color' ? 'Black' : key.name}`}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            ))}

            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="selling_price"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="variant-selling-price">Selling price ({currencyCode})</FieldLabel>
                    <Input
                      id="variant-selling-price"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={field.value}
                      aria-invalid={fieldState.invalid}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <Controller
                name="cost_price"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="variant-cost-price">Cost price ({currencyCode})</FieldLabel>
                    <Input
                      id="variant-cost-price"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={field.value}
                      aria-invalid={fieldState.invalid}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </div>

          </FieldGroup>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEditing ? 'Update variant' : 'Add variant'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
export default VariantFormDialog
