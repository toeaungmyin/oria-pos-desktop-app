import type { ColumnDef } from '@tanstack/react-table'
import type { LocationDTO } from '@shared/location/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { LocationRowActions } from './actions'
import { Badge } from '@/components/ui/badge'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

type CreateLocationColumnsOptions = {
  onChanged: () => void
}

export function createLocationColumns({
  onChanged
}: CreateLocationColumnsOptions): ColumnDef<LocationDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Location Name" />,
      cell: ({ row }) => <span className="font-medium text-foreground">{row.getValue('name')}</span>
    },
    {
      accessorKey: 'is_warehouse',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Type" />,
      cell: ({ row }) => {
        const isWarehouse = row.getValue('is_warehouse') as boolean
        return (
          <Badge variant={isWarehouse ? 'default' : 'secondary'}>
            {isWarehouse ? 'Warehouse' : 'Store'}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'address',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Address" />,
      cell: ({ row }) => {
        const address = row.getValue('address') as string | null
        return <span className="text-muted-foreground">{address ?? '—'}</span>
      }
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Created at" />,
      cell: ({ row }) => (
        <span className="text-caption text-muted-foreground tabular-nums">
          {formatDateTime(row.getValue('created_at'))}
        </span>
      )
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <LocationRowActions location={row.original} onChanged={onChanged} />
      ),
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}
