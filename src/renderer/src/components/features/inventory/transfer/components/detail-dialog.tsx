import * as React from 'react'
import { Check, Send, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { StatusIndicator } from '@renderer/components/features/design/status-indicator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { StockTransferDTO } from '@shared/transfer/types'
import { useTransferStatus } from '../hooks'

type TransferDetailDialogProps = {
  transfer: StockTransferDTO | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

export function TransferDetailDialog({
  transfer,
  open,
  onOpenChange,
  onChanged
}: TransferDetailDialogProps): React.ReactNode {
  const { updateStatus, isLoading } = useTransferStatus()

  if (!transfer) return null

  const handleUpdateStatus = async (status: 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'): Promise<void> => {
    let actionLabel = ''
    switch (status) {
      case 'IN_TRANSIT':
        actionLabel = 'ship'
        break
      case 'COMPLETED':
        actionLabel = 'complete'
        break
      case 'CANCELLED':
        actionLabel = 'cancel'
        break
    }

    const response = await updateStatus({ id: transfer.id, status })
    if (response.success) {
      toast.success(`Transfer successfully updated to ${status.toLowerCase().replace('_', ' ')}.`)
      onChanged()
      onOpenChange(false)
    } else {
      toast.error(response.error || `Failed to ${actionLabel} transfer.`)
    }
  }

  const renderStatusIndicator = (status: string): React.ReactNode => {
    switch (status) {
      case 'PENDING':
        return <StatusIndicator status="info" label="Pending" />
      case 'IN_TRANSIT':
        return <StatusIndicator status="warning" label="In Transit" pulse />
      case 'COMPLETED':
        return <StatusIndicator status="success" label="Completed" />
      case 'CANCELLED':
        return <StatusIndicator status="error" label="Cancelled" />
      default:
        return <StatusIndicator status="neutral" label={status} />
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle className="font-mono text-lg">{transfer.transfer_number}</DialogTitle>
            {renderStatusIndicator(transfer.status)}
          </div>
          <DialogDescription>
            Created on {formatDateTime(transfer.created_at)}
          </DialogDescription>
        </DialogHeader>

        {/* Transfer Locations Meta */}
        <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-muted/40 border">
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Origin (From)
            </span>
            <span className="font-medium text-sm text-foreground">{transfer.from_location_name}</span>
          </div>
          <div>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Destination (To)
            </span>
            <span className="font-medium text-sm text-foreground">{transfer.to_location_name}</span>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 min-h-[150px] overflow-auto rounded-lg border bg-card mt-4">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10">
              <TableRow>
                <TableHead>Product Variant</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="w-24 text-right">Qty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(transfer.items || []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold">{item.product_name}</span>
                      {item.attribute_summary && (
                        <span className="text-xs text-muted-foreground">{item.attribute_summary}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-roboto text-xs">{item.sku}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{item.quantity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Action Controls */}
        <div className="flex justify-between items-center border-t pt-4 mt-6">
          <div className="flex gap-2">
            {(transfer.status === 'PENDING' || transfer.status === 'IN_TRANSIT') && (
              <Button
                variant="outline"
                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
                disabled={isLoading}
                onClick={() => handleUpdateStatus('CANCELLED')}
              >
                <XCircle className="size-4 mr-2" />
                Cancel Transfer
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" disabled={isLoading} onClick={() => onOpenChange(false)}>
              Close
            </Button>

            {transfer.status === 'PENDING' && (
              <Button disabled={isLoading} onClick={() => handleUpdateStatus('IN_TRANSIT')}>
                <Send className="size-4 mr-2" />
                Ship Transfer
              </Button>
            )}

            {transfer.status === 'IN_TRANSIT' && (
              <Button disabled={isLoading} onClick={() => handleUpdateStatus('COMPLETED')} className="bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                <Check className="size-4 mr-2" />
                Receive & Complete
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
