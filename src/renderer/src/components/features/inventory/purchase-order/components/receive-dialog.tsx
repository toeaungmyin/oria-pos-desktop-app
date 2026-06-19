import * as React from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from '@/components/ui/table'
import type { PurchaseOrderDTO } from '@shared/purchase-order/types'
import type { LocationDTO } from '@shared/location/types'
import { usePurchaseOrderReceive } from '../hooks'
import { mapReceiveFormToPayload } from '@shared/purchase-order/schemas'

type ReceiveStockDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  po: PurchaseOrderDTO
  locations: LocationDTO[]
  onSuccess: () => void
}

type ReceiveItemState = {
  variant_id: string
  product_name: string
  sku: string
  quantity_ordered: number
  quantity_previously_received: number
  quantity_received: number // Input value
}

export function ReceiveStockDialog({
  open,
  onOpenChange,
  po,
  locations,
  onSuccess
}: ReceiveStockDialogProps): React.ReactNode {
  const { receive, isLoading } = usePurchaseOrderReceive()

  const [locationId, setLocationId] = React.useState<string>('')
  const [items, setItems] = React.useState<ReceiveItemState[]>([])

  // Reset/Initialize items when dialog opens
  React.useEffect(() => {
    if (open) {
      setLocationId('')
      
      // Filter items to show only those with outstanding quantities
      const outstanding = po.items
        .filter((item) => item.quantity_received < item.quantity_ordered)
        .map((item): ReceiveItemState => {
          const remaining = item.quantity_ordered - item.quantity_received
          return {
            variant_id: item.variant_id,
            product_name: item.product_name,
            sku: item.sku,
            quantity_ordered: item.quantity_ordered,
            quantity_previously_received: item.quantity_received,
            quantity_received: remaining // Default input to full remaining quantity
          }
        })
      setItems(outstanding)
    }
  }, [open, po])

  const handleQtyChange = (variantId: string, value: string): void => {
    const qty = parseFloat(value)
    if (isNaN(qty) || qty < 0) return

    setItems((prev) =>
      prev.map((item) => {
        if (item.variant_id === variantId) {
          const remaining = item.quantity_ordered - item.quantity_previously_received
          // Clamp quantity received to outstanding amount
          const clamped = Math.min(qty, remaining)
          return { ...item, quantity_received: clamped }
        }
        return item
      })
    )
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    if (!locationId) {
      toast.error('Please select a receiving location.')
      return
    }

    const validItems = items.filter((item) => item.quantity_received > 0)
    if (validItems.length === 0) {
      toast.error('Please enter a quantity greater than 0 to receive for at least one item.')
      return
    }

    const payload = mapReceiveFormToPayload(po.id, {
      location_id: locationId,
      items
    })

    const response = await receive(payload)

    if (response.success) {
      toast.success('Stock items received successfully.')
      onOpenChange(false)
      onSuccess()
    } else {
      toast.error(response.error || 'Failed to receive stock.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Receive inventory stock</DialogTitle>
          <DialogDescription>
            Record physical item arrivals from purchase order **{po.order_number}**. This will increase stock counts at the selected location.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 space-y-6" noValidate>
          {/* Location Selection */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="receive-loc" className="text-xs font-semibold text-muted-foreground uppercase">
              Receiving location (destination)
            </label>
            <Select value={locationId} onValueChange={setLocationId} disabled={isLoading}>
              <SelectTrigger id="receive-loc" className="w-full">
                <SelectValue placeholder="Select receiving location..." />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name} {loc.is_warehouse ? '(Warehouse)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Items Outstanding List */}
          <div className="flex-1 min-h-[150px] overflow-auto border rounded-lg bg-card">
            {items.length > 0 ? (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Product variant</TableHead>
                    <TableHead className="text-right w-24">Ordered</TableHead>
                    <TableHead className="text-right w-24">Received</TableHead>
                    <TableHead className="text-right w-32">Receiving now</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const remaining = item.quantity_ordered - item.quantity_previously_received
                    return (
                      <TableRow key={item.variant_id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-semibold text-foreground text-sm">{item.product_name}</span>
                            <span className="text-xs text-muted-foreground font-roboto">{item.sku}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm tabular-nums text-muted-foreground">
                          {item.quantity_ordered}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm tabular-nums text-muted-foreground">
                          {item.quantity_previously_received}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end gap-1">
                            <Input
                              type="number"
                              min="0"
                              max={remaining}
                              step="any"
                              className="h-8 w-24 text-right text-sm font-mono"
                              value={item.quantity_received}
                              onChange={(e) => handleQtyChange(item.variant_id, e.target.value)}
                              disabled={isLoading || !locationId}
                            />
                            <span className="text-[10px] text-muted-foreground">
                              Max: {remaining} outstanding
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="h-full py-8 text-center text-sm text-muted-foreground">
                All ordered items have already been received.
              </div>
            )}
          </div>

          {/* Action Footer */}
          <DialogFooter className="border-t pt-4">
            <DialogClose asChild>
              <Button type="button" variant="ghost" disabled={isLoading}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading || !locationId || items.length === 0}>
              {isLoading ? 'Processing...' : 'Receive stock'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
