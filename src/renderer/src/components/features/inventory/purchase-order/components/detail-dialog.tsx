import * as React from 'react'
import { Calendar, Truck, Landmark, Trash2, XCircle, Send } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from '@/components/ui/table'
import type { PurchaseOrderDTO } from '@shared/purchase-order/types'
import type { LocationDTO } from '@shared/location/types'
import { StatusIndicator } from '@renderer/components/features/design/status-indicator'
import { useFormatCurrency } from '@/lib/currency'
import { usePurchaseOrderStatus } from '../hooks'
import { ReceiveStockDialog } from './receive-dialog'

type PODetailDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  po: PurchaseOrderDTO | null
  locations: LocationDTO[]
  onChanged: () => void
}

export function PurchaseOrderDetailDialog({
  open,
  onOpenChange,
  po,
  locations,
  onChanged
}: PODetailDialogProps): React.ReactNode {
  if (!po) return null

  const formatCurrency = useFormatCurrency()
  const { updateStatus, remove, isLoading } = usePurchaseOrderStatus()
  const [receiveOpen, setReceiveOpen] = React.useState(false)

  const handleUpdateStatus = async (status: 'ORDERED' | 'CANCELLED'): Promise<void> => {
    const response = await updateStatus({ id: po.id, status })
    if (response.success) {
      toast.success(`Purchase order status updated to ${status}.`)
      onChanged()
      onOpenChange(false)
    } else {
      toast.error(response.error || 'Failed to update order status.')
    }
  }

  const handleDelete = async (): Promise<void> => {
    const response = await remove({ id: po.id })
    if (response.success) {
      toast.success('Purchase order removed successfully.')
      onChanged()
      onOpenChange(false)
    } else {
      toast.error(response.error || 'Failed to remove purchase order.')
    }
  }

  const hasOutstandingItems = po.items.some((item) => item.quantity_received < item.quantity_ordered)

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-6">
          <DialogHeader className="border-b pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <DialogTitle className="font-mono text-lg">{po.order_number}</DialogTitle>
                  {po.status === 'PENDING' && <StatusIndicator status="neutral" label="Pending (draft)" />}
                  {po.status === 'ORDERED' && <StatusIndicator status="info" label="Ordered" />}
                  {po.status === 'PARTIAL' && <StatusIndicator status="warning" label="Partially received" pulse />}
                  {po.status === 'RECEIVED' && <StatusIndicator status="success" label="Received" />}
                  {po.status === 'CANCELLED' && <StatusIndicator status="error" label="Cancelled" />}
                </div>
                <DialogDescription className="mt-1">
                  Procurement details for order placed with **{po.supplier_name}**.
                </DialogDescription>
              </div>
              <div className="text-right pr-6">
                <span className="text-xs font-semibold text-muted-foreground uppercase block">
                  Total value
                </span>
                <span className="text-xl font-mono font-bold text-primary tabular-nums">
                  {formatCurrency(po.total_cost)}
                </span>
              </div>
            </div>
          </DialogHeader>

          {/* Details Metadata grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/30 p-4 rounded-lg border text-sm my-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Landmark className="size-4 shrink-0 text-muted-foreground" />
              <span>
                <strong>Supplier:</strong> {po.supplier_name}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-4 shrink-0 text-muted-foreground" />
              <span>
                <strong>Order date:</strong>{' '}
                {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(po.order_date))}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-4 shrink-0 text-muted-foreground" />
              <span>
                <strong>Expected date:</strong>{' '}
                {po.expected_date
                  ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
                      new Date(po.expected_date)
                    )
                  : 'Not specified'}
              </span>
            </div>
          </div>

          {/* Items Table list */}
          <div className="flex-1 min-h-[150px] overflow-auto border rounded-lg bg-card shadow-fluent-rest">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Product variant</TableHead>
                  <TableHead className="font-roboto">SKU</TableHead>
                  <TableHead className="text-right">Unit cost</TableHead>
                  <TableHead className="text-right">Ordered</TableHead>
                  <TableHead className="text-right">Received</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {po.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground text-sm">{item.product_name}</span>
                        {item.attribute_summary && (
                          <span className="text-xs text-muted-foreground">{item.attribute_summary}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-roboto text-xs">{item.sku}</TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {formatCurrency(item.unit_cost)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {item.quantity_ordered}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular-nums">
                      {item.quantity_received}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm font-semibold tabular-nums text-foreground">
                      {formatCurrency(item.total_cost)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t pt-4 mt-4 gap-4">
            <div>
              {(po.status === 'PENDING' || po.status === 'CANCELLED') && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isLoading}
                  onClick={() => void handleDelete()}
                >
                  <Trash2 />
                  Delete order
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button type="button" variant="ghost" disabled={isLoading}>
                  Close
                </Button>
              </DialogClose>

              {po.status === 'PENDING' && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isLoading}
                    onClick={() => void handleUpdateStatus('CANCELLED')}
                  >
                    <XCircle />
                    Cancel order
                  </Button>
                  <Button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleUpdateStatus('ORDERED')}
                  >
                    <Send />
                    Mark as ordered
                  </Button>
                </>
              )}

              {(po.status === 'ORDERED' || po.status === 'PARTIAL') && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isLoading}
                    onClick={() => void handleUpdateStatus('CANCELLED')}
                  >
                    <XCircle />
                    Cancel order
                  </Button>
                  {hasOutstandingItems && (
                    <Button
                      type="button"
                      disabled={isLoading}
                      onClick={() => setReceiveOpen(true)}
                    >
                      <Truck />
                      Receive stock
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Received Stock Dialog */}
      {receiveOpen && (
        <ReceiveStockDialog
          open={receiveOpen}
          onOpenChange={setReceiveOpen}
          po={po}
          locations={locations}
          onSuccess={() => {
            setReceiveOpen(false)
            onChanged()
            onOpenChange(false)
          }}
        />
      )}
    </>
  )
}
