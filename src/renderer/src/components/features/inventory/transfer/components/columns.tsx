import type { ColumnDef } from '@tanstack/react-table'
import type { StockTransferDTO } from '@shared/transfer/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { StatusIndicator } from '@renderer/components/features/design/status-indicator'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

export const getTransferColumns = (
  onViewDetails: (transfer: StockTransferDTO) => void
): ColumnDef<StockTransferDTO>[] => [
  {
    accessorKey: 'transfer_number',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Transfer #" />,
    cell: ({ row }) => {
      const item = row.original
      return (
        <button
          onClick={() => onViewDetails(item)}
          className="font-mono text-xs font-semibold text-primary hover:underline cursor-pointer bg-transparent border-none p-0 text-left"
        >
          {item.transfer_number}
        </button>
      )
    }
  },
  {
    accessorKey: 'from_location_name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Origin (From)" />,
    cell: ({ row }) => <span className="font-medium text-foreground">{row.getValue('from_location_name')}</span>
  },
  {
    accessorKey: 'to_location_name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Destination (To)" />,
    cell: ({ row }) => <span className="font-medium text-foreground">{row.getValue('to_location_name')}</span>
  },
  {
    accessorKey: 'items',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Items" />,
    cell: ({ row }) => {
      const items = row.original.items || []
      const totalQty = items.reduce((acc, i) => acc + i.quantity, 0)
      return (
        <span className="text-muted-foreground">
          {items.length} {items.length === 1 ? 'item' : 'items'} ({totalQty} {totalQty === 1 ? 'unit' : 'units'})
        </span>
      )
    }
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => {
      const status = row.getValue('status') as string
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
  },
  {
    accessorKey: 'created_at',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Date Created" />,
    cell: ({ row }) => (
      <span className="text-caption text-muted-foreground tabular-nums">
        {formatDateTime(row.getValue('created_at'))}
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
          View Details
        </button>
      )
    }
  }
]
