import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { adjustStockSchema } from '@shared/stock/schemas'
import type { StockItemDTO } from '@shared/stock/types'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { useStockAdjust } from '../hooks'

type AdjustStockDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  stockItem: StockItemDTO
  onChanged: () => void
}

type FormValues = {
  quantity_change: string
  reason: 'COUNT_DISCREPANCY' | 'SPOILAGE' | 'THEFT' | 'LOSS'
  approved_by: string
}

export function AdjustStockDialog({
  open,
  onOpenChange,
  stockItem,
  onChanged
}: AdjustStockDialogProps): React.ReactNode {
  const { adjust, isLoading, reset } = useStockAdjust()

  const form = useForm<FormValues>({
    resolver: zodResolver(
      adjustStockSchema.extend({
        quantity_change: z.preprocess(
          (val) => Number(val),
          z.number().refine((val) => val !== 0, 'Quantity change cannot be 0.')
        )
      })
    ),
    defaultValues: {
      quantity_change: '',
      reason: 'COUNT_DISCREPANCY',
      approved_by: ''
    }
  })

  const handleOpenChange = (isOpen: boolean): void => {
    onOpenChange(isOpen)
    if (!isOpen) {
      form.reset()
      reset()
    }
  }

  const onSubmit = async (values: FormValues): Promise<void> => {
    const change = Number(values.quantity_change)
    const response = await adjust({
      variant_id: stockItem.variant_id,
      location_id: stockItem.location_id,
      quantity_change: change,
      reason: values.reason,
      approved_by: values.approved_by.trim() || null
    })

    if (response.success) {
      toast.success('Stock adjusted successfully.')
      handleOpenChange(false)
      onChanged()
    } else {
      toast.error(response.error || 'Failed to adjust stock.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock</DialogTitle>
          <DialogDescription>
            Record manual stock adjustments for "{stockItem.product_name}" (SKU: {stockItem.sku}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FieldGroup className="grid grid-cols-1 gap-4">
            <Controller
              name="quantity_change"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="qty-change">Quantity Change</FieldLabel>
                  <Input
                    {...field}
                    id="qty-change"
                    type="number"
                    placeholder="e.g. -5 to reduce, 10 to add"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoFocus
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="reason"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="adjust-reason">Reason</FieldLabel>
                  <Select disabled={isLoading} value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="adjust-reason" className="w-full">
                      <SelectValue placeholder="Select a reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COUNT_DISCREPANCY">Count Discrepancy (Audit Correction)</SelectItem>
                      <SelectItem value="SPOILAGE">Spoilage (Expired/Damaged)</SelectItem>
                      <SelectItem value="THEFT">Theft</SelectItem>
                      <SelectItem value="LOSS">Loss</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="approved_by"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="approved-by">Approved By (optional)</FieldLabel>
                  <Input
                    {...field}
                    id="approved-by"
                    placeholder="Manager name"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </FieldGroup>

          <div className="flex justify-end gap-2 border-t pt-4 mt-6">
            <Button type="button" variant="ghost" disabled={isLoading} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Apply Adjustment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
