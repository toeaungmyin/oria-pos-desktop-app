import type { ColumnDef } from '@tanstack/react-table'
import type { StockItemDTO } from '@shared/stock/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Scale, BellRing } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type CreateStockColumnsOptions = {
  onAdjust: (item: StockItemDTO) => void
  onReorder: (item: StockItemDTO) => void
}

export function createStockColumns({
  onAdjust,
  onReorder
}: CreateStockColumnsOptions): ColumnDef<StockItemDTO>[] {
  return [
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
      accessorKey: 'quantity_on_hand',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Physical Count" />,
      cell: ({ row }) => <span className="font-semibold tabular-nums">{row.getValue('quantity_on_hand')}</span>
    },
    {
      accessorKey: 'reserved_stock',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Reserved" />,
      cell: ({ row }) => <span className="text-muted-foreground tabular-nums">{row.getValue('reserved_stock')}</span>
    },
    {
      id: 'available',
      header: 'Available',
      cell: ({ row }) => {
        const item = row.original
        const available = item.quantity_on_hand - item.reserved_stock
        return <span className="font-semibold tabular-nums text-foreground">{available}</span>
      }
    },
    {
      accessorKey: 'reorder_level',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Reorder Level" />,
      cell: ({ row }) => <span className="text-muted-foreground tabular-nums">{row.getValue('reorder_level')}</span>
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const item = row.original
        const available = item.quantity_on_hand - item.reserved_stock

        if (available <= 0) {
          return <Badge variant="destructive">Out of Stock</Badge>
        }
        if (available <= item.reorder_level) {
          return <Badge className="bg-amber-500 hover:bg-amber-600 text-white">Low Stock</Badge>
        }
        return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">In Stock</Badge>
      }
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${item.product_name}`}>
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Stock Management</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onAdjust(item)}>
                  <Scale />
                  Adjust Stock Count
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onReorder(item)}>
                  <BellRing />
                  Configure Alert Threshold
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}
