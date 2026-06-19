import type { ColumnDef } from '@tanstack/react-table'
import type { PurchaseOrderDTO } from '@shared/purchase-order/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { StatusIndicator } from '@renderer/components/features/design/status-indicator'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium'
  }).format(new Date(value))
}

type CreatePOColumnsOptions = {
  onViewDetails: (po: PurchaseOrderDTO) => void
  formatCost: (cents: number) => string
}

export function createPurchaseOrderColumns({
  onViewDetails,
  formatCost
}: CreatePOColumnsOptions): ColumnDef<PurchaseOrderDTO>[] {
  return [
    {
      accessorKey: 'order_number',
      header: ({ column }) => <DataTableColumnHeader column={column} title="PO #" />,
      cell: ({ row }) => {
        const item = row.original
        return (
          <button
            onClick={() => onViewDetails(item)}
            className="font-mono text-xs font-semibold text-primary hover:underline cursor-pointer bg-transparent border-none p-0 text-left"
          >
            {item.order_number}
          </button>
        )
      }
    },
    {
      accessorKey: 'supplier_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Supplier" />,
      cell: ({ row }) => <span className="font-medium text-foreground">{row.getValue('supplier_name')}</span>
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        switch (status) {
          case 'PENDING':
            return <StatusIndicator status="neutral" label="Pending (draft)" />
          case 'ORDERED':
            return <StatusIndicator status="info" label="Ordered" />
          case 'PARTIAL':
            return <StatusIndicator status="warning" label="Partially received" pulse />
          case 'RECEIVED':
            return <StatusIndicator status="success" label="Received" />
          case 'CANCELLED':
            return <StatusIndicator status="error" label="Cancelled" />
          default:
            return <StatusIndicator status="neutral" label={status} />
        }
      }
    },
    {
      accessorKey: 'total_cost',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Total cost" />,
      cell: ({ row }) => {
        const cost = row.getValue('total_cost') as number
        return <span className="font-mono font-medium text-foreground">{formatCost(cost)}</span>
      }
    },
    {
      accessorKey: 'expected_date',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Expected date" />,
      cell: ({ row }) => (
        <span className="text-caption text-muted-foreground">
          {formatDate(row.getValue('expected_date'))}
        </span>
      )
    },
    {
      accessorKey: 'order_date',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Date ordered" />,
      cell: ({ row }) => (
        <span className="text-caption text-muted-foreground tabular-nums">
          {formatDateTime(row.getValue('order_date'))}
        </span>
      )
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const item = row.original
        return (
          <button
            onClick={() => onViewDetails(item)}
            className="text-xs text-primary hover:underline cursor-pointer bg-transparent border-none p-0"
          >
            View details
          </button>
        )
      },
      meta: {
        className: 'w-[5.5rem] text-right'
      }
    }
  ]
}
