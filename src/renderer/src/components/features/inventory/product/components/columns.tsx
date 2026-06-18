import type { ColumnDef } from '@tanstack/react-table'
import type { ProductDTO } from '@shared/product/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { ProductRowActions } from './actions'
import { Badge } from '@/components/ui/badge'

type CreateProductColumnsOptions = {
  onChanged: () => void
}

export function createProductColumns({
  onChanged
}: CreateProductColumnsOptions): ColumnDef<ProductDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{row.getValue('name')}</span>
          {row.original.description && (
            <span className="text-caption text-muted-foreground line-clamp-1">
              {row.original.description}
            </span>
          )}
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        let variant: 'default' | 'secondary' | 'outline' | 'destructive' = 'default'

        if (status === 'INACTIVE') {
          variant = 'destructive'
        } else if (status === 'DRAFT') {
          variant = 'secondary'
        }

        return <Badge variant={variant}>{status}</Badge>
      }
    },
    {
      accessorKey: 'category_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.getValue('category_name') ?? '—'}</span>
      )
    },
    {
      accessorKey: 'unit_of_measure',
      header: ({ column }) => <DataTableColumnHeader column={column} title="UoM" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.getValue('unit_of_measure')}</span>
      )
    },
    {
      accessorKey: 'tax_rate',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Tax rate" />,
      cell: ({ row }) => {
        const rate = row.getValue('tax_rate') as number
        return <span className="tabular-nums font-normal">{rate.toFixed(2)}%</span>
      }
    },
    {
      id: 'variants_count',
      header: 'Variants',
      cell: ({ row }) => {
        const count = row.original.variants?.length ?? 0
        return (
          <Badge variant="outline">
            {count} variant{count === 1 ? '' : 's'}
          </Badge>
        )
      }
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <ProductRowActions product={row.original} onChanged={onChanged} />,
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}
export default createProductColumns
