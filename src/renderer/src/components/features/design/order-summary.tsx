import * as React from 'react'
import { MinusIcon, PlusIcon, Trash2Icon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useFormatCurrency } from '@/lib/currency'

export type OrderLine = {
  id: string
  name: string
  unitPrice: number
  quantity: number
}

type OrderSummaryProps = React.ComponentProps<'div'> & {
  lines: OrderLine[]
  currency?: string
  taxRate?: number
  onIncrement?: (id: string) => void
  onDecrement?: (id: string) => void
  onRemove?: (id: string) => void
  onCheckout?: () => void
}

function OrderSummary({
  className,
  lines,
  currency,
  taxRate = 0.08,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
  ...props
}: OrderSummaryProps) {
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
  const tax = subtotal * taxRate
  const total = subtotal + tax
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)

  const format = useFormatCurrency()
  const money = (value: number): string => format(value)

  return (
    <div data-slot="order-summary" className={cn('flex h-full flex-col', className)} {...props}>
      <div className="flex items-center justify-between">
        <h3 className="text-body-strong text-foreground">Current order</h3>
        <span className="text-caption text-muted-foreground">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <Separator className="my-3" />

      <div className="flex-1 space-y-3 overflow-y-auto">
        {lines.map((line) => (
          <div key={line.id} className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{line.name}</p>
              <p className="text-caption text-muted-foreground">{money(line.unitPrice)} each</p>
              <div className="mt-1.5 inline-flex items-center gap-1">
                <Button
                  size="icon-xs"
                  variant="outline"
                  onClick={() => onDecrement?.(line.id)}
                  aria-label="Decrease quantity"
                >
                  <MinusIcon />
                </Button>
                <span className="w-7 text-center text-sm tabular-nums">{line.quantity}</span>
                <Button
                  size="icon-xs"
                  variant="outline"
                  onClick={() => onIncrement?.(line.id)}
                  aria-label="Increase quantity"
                >
                  <PlusIcon />
                </Button>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-medium tabular-nums text-foreground">
                {money(line.unitPrice * line.quantity)}
              </span>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => onRemove?.(line.id)}
                aria-label={`Remove ${line.name}`}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2Icon />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Separator className="my-3" />

      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{money(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <dt>Tax ({Math.round(taxRate * 100)}%)</dt>
          <dd className="tabular-nums">{money(tax)}</dd>
        </div>
        <div className="flex justify-between pt-1 text-body-strong text-foreground">
          <dt>Total</dt>
          <dd className="tabular-nums">{money(total)}</dd>
        </div>
      </dl>

      <Button size="lg" className="mt-4 w-full" onClick={onCheckout}>
        Charge {money(total)}
      </Button>
    </div>
  )
}

export { OrderSummary }
export default OrderSummary
