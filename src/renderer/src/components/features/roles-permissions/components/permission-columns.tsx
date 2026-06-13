import type { ColumnDef } from '@tanstack/react-table'

import type { PermissionDTO } from '@shared/permission/types'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'

import { PermissionRowActions } from './permission-actions'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

type CreatePermissionColumnsOptions = {
  onPermissionChanged: () => void
}

function createPermissionColumns({
  onPermissionChanged
}: CreatePermissionColumnsOptions): ColumnDef<PermissionDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Permission" />,
      cell: ({ row }) => (
        <Badge variant="secondary" className="font-mono text-caption">
          {row.getValue('name')}
        </Badge>
      )
    },
    {
      accessorKey: 'description',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Description" />,
      cell: ({ row }) => {
        const description = row.getValue('description') as string | null

        return description ? (
          <span className="text-caption text-muted-foreground">{description}</span>
        ) : (
          <span className="text-caption text-muted-foreground">—</span>
        )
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
        <PermissionRowActions permission={row.original} onChanged={onPermissionChanged} />
      ),
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}

export { createPermissionColumns }
