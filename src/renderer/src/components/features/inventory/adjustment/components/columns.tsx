import type { ColumnDef } from '@tanstack/react-table'
import type { StockAdjustmentDTO } from '@shared/adjustment/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { Badge } from '@/components/ui/badge'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

export const adjustmentColumns: ColumnDef<StockAdjustmentDTO>[] = [
  {
    accessorKey: 'product_name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
    cell: ({ row }) => {
      const item = row.original
      return (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{item.product_name}</span>
          {item.attribute_summary ? (
            <span className="text-xs text-muted-foreground">{item.attribute_summary}</span>
          ) : null}
        </div>
      )
    }
  },
  {
    accessorKey: 'sku',
    header: ({ column }) => <DataTableColumnHeader column={column} title="SKU" />,
    cell: ({ row }) => <span className="font-mono text-xs">{row.getValue('sku')}</span>
  },
  {
    accessorKey: 'location_name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Location" />,
    cell: ({ row }) => <span className="text-muted-foreground">{row.getValue('location_name')}</span>
  },
  {
    accessorKey: 'quantity_change',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Quantity Change" />,
    cell: ({ row }) => {
      const val = row.getValue('quantity_change') as number
      const isPositive = val > 0
      return (
        <span className={`font-semibold tabular-nums ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isPositive ? `+${val}` : val}
        </span>
      )
    }
  },
  {
    accessorKey: 'reason',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Reason" />,
    cell: ({ row }) => {
      const val = row.getValue('reason') as string
      switch (val) {
        case 'COUNT_DISCREPANCY':
          return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Audit Correction</Badge>
        case 'SPOILAGE':
          return <Badge className="bg-amber-500 hover:bg-amber-600 text-white">Spoilage</Badge>
        case 'THEFT':
          return <Badge variant="destructive">Theft</Badge>
        case 'LOSS':
          return <Badge variant="secondary">Loss</Badge>
        default:
          return <Badge variant="outline">{val}</Badge>
      }
    }
  },
  {
    accessorKey: 'approved_by',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Approved By" />,
    cell: ({ row }) => {
      const approvedBy = row.getValue('approved_by') as string | null
      return <span className="text-muted-foreground">{approvedBy ?? '—'}</span>
    }
  },
  {
    accessorKey: 'timestamp',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Date & Time" />,
    cell: ({ row }) => (
      <span className="text-caption text-muted-foreground tabular-nums">
        {formatDateTime(row.getValue('timestamp'))}
      </span>
    )
  }
]
