import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { updateReorderLevelSchema } from '@shared/stock/schemas'
import type { StockItemDTO } from '@shared/stock/types'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { useStockReorder } from '../hooks'

type ReorderLevelDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  stockItem: StockItemDTO
  onChanged: () => void
}

type FormValues = {
  reorder_level: string
}

export function ReorderLevelDialog({
  open,
  onOpenChange,
  stockItem,
  onChanged
}: ReorderLevelDialogProps): React.ReactNode {
  const { updateReorderLevel, isLoading, reset } = useStockReorder()

  const form = useForm<FormValues>({
    resolver: zodResolver(
      updateReorderLevelSchema.extend({
        reorder_level: z.preprocess(
          (val) => Number(val),
          z.number().min(0, 'Reorder level must be at least 0.')
        )
      })
    ),
    defaultValues: {
      reorder_level: String(stockItem.reorder_level)
    }
  })

  React.useEffect(() => {
    if (open) {
      form.setValue('reorder_level', String(stockItem.reorder_level))
    }
  }, [open, stockItem.reorder_level, form])

  const handleOpenChange = (isOpen: boolean): void => {
    onOpenChange(isOpen)
    if (!isOpen) {
      reset()
    }
  }

  const onSubmit = async (values: FormValues): Promise<void> => {
    const level = Number(values.reorder_level)
    const response = await updateReorderLevel({
      variant_id: stockItem.variant_id,
      location_id: stockItem.location_id,
      reorder_level: level
    })

    if (response.success) {
      toast.success('Reorder level updated successfully.')
      handleOpenChange(false)
      onChanged()
    } else {
      toast.error(response.error || 'Failed to update reorder level.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Reorder Threshold</DialogTitle>
          <DialogDescription>
            Configure the safety restock threshold for "{stockItem.product_name}" (SKU: {stockItem.sku}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FieldGroup className="grid grid-cols-1 gap-4">
            <Controller
              name="reorder_level"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reorder-level">Reorder Alert Level</FieldLabel>
                  <Input
                    {...field}
                    id="reorder-level"
                    type="number"
                    placeholder="e.g. 5"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoFocus
                  />
                  <div className="text-[0.75rem] text-muted-foreground mt-1">
                    When available stock drops below this value, a low-stock alert badge will trigger.
                  </div>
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
              {isLoading ? 'Saving...' : 'Save Threshold'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
