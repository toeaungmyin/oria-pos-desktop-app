import type { ColumnDef } from '@tanstack/react-table'

import type { RoleDTO } from '@shared/role/types'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'

import { RoleRowActions } from './role-actions'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

type CreateRoleColumnsOptions = {
  onRoleChanged: () => void
}

function createRoleColumns({ onRoleChanged }: CreateRoleColumnsOptions): ColumnDef<RoleDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const role = row.original

        return (
          <div className="min-w-[10rem]">
            <p className="text-body-strong text-foreground">{role.name}</p>
            {role.description ? (
              <p className="truncate text-caption text-muted-foreground">{role.description}</p>
            ) : null}
          </div>
        )
      }
    },
    {
      id: 'permissions',
      accessorFn: (row) => row.permissions.map((p) => p.name).join(' '),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Permissions" />,
      cell: ({ row }) => {
        const role = row.original
        const count = role.permissions.length

        if (count === 0) {
          return <span className="text-caption text-muted-foreground">None</span>
        }

        return (
          <div className="flex min-w-[12rem] flex-wrap gap-1">
            {role.permissions.slice(0, 3).map((permission) => (
              <Badge key={permission.id} variant="secondary" className="font-mono text-caption">
                {permission.name}
              </Badge>
            ))}
            {count > 3 ? (
              <Badge variant="outline" className="text-caption">
                +{count - 3} more
              </Badge>
            ) : null}
          </div>
        )
      },
      enableSorting: false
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
      cell: ({ row }) => <RoleRowActions role={row.original} onChanged={onRoleChanged} />,
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}

export { createRoleColumns }
