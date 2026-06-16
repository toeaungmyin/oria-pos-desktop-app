import type { ColumnDef } from '@tanstack/react-table'

import type { UserDTO } from '@shared/user/types'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'

import { UserRowActions } from './actions'

function getInitials(name: string, email: string | null, username: string): string {
  const parts = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)

  if (parts.length > 0) {
    return parts.join('').toUpperCase()
  }

  if (email) {
    return email.slice(0, 2).toUpperCase()
  }

  return username.slice(0, 2).toUpperCase()
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

function formatRelativeTime(value: string | null): string {
  if (!value) {
    return 'Never'
  }

  const diffSeconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  const divisions: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
    ['second', 1]
  ]

  for (const [unit, secondsInUnit] of divisions) {
    if (Math.abs(diffSeconds) >= secondsInUnit || unit === 'second') {
      return formatter.format(Math.round(diffSeconds / secondsInUnit), unit)
    }
  }

  return 'Never'
}

type CreateUserColumnsOptions = {
  onUserRemoved: () => void
}

function createUserColumns({ onUserRemoved }: CreateUserColumnsOptions): ColumnDef<UserDTO>[] {
  return [
    {
      id: 'member',
      accessorFn: (row) => `${row.name} ${row.username}`,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Member" />,
      cell: ({ row }) => {
        const user = row.original

        return (
          <div className="flex min-w-[12rem] items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary/15 text-primary">
                {getInitials(user.name, user.email, user.username)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-caption text-muted-foreground">@{user.username}</p>
            </div>
          </div>
        )
      },
      sortingFn: (rowA, rowB) => rowA.original.name.localeCompare(rowB.original.name)
    },
    {
      id: 'contact',
      accessorFn: (row) => [row.email, row.phone_number].filter(Boolean).join(' '),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Contact info" />,
      cell: ({ row }) => {
        const user = row.original
        const hasEmail = Boolean(user.email)
        const hasPhone = Boolean(user.phone_number)

        if (!hasEmail && !hasPhone) {
          return <span className="text-caption text-muted-foreground">—</span>
        }

        return (
          <div className="min-w-[10rem] space-y-0.5">
            {hasEmail ? (
              <p className="truncate text-caption text-foreground">{user.email}</p>
            ) : null}
            {hasPhone ? (
              <p className="truncate text-caption text-muted-foreground tabular-nums">
                {user.phone_number}
              </p>
            ) : null}
          </div>
        )
      }
    },
    {
      id: 'role',
      accessorFn: (row) => row.roles.join(', '),
      enableSorting: false,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => {
        const user = row.original
        if (!user.roles || user.roles.length === 0) {
          return <span className="text-caption text-muted-foreground">—</span>
        }

        return (
          <div className="flex flex-wrap gap-1">
            {user.roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground capitalize"
              >
                {role.replace('-', ' ')}
              </span>
            ))}
          </div>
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
      accessorKey: 'last_login_at',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Last login" />,
      cell: ({ row }) => (
        <span className="text-caption text-muted-foreground">
          {formatRelativeTime(row.getValue('last_login_at'))}
        </span>
      )
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <UserRowActions user={row.original} onRemoved={onUserRemoved} />,
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}

export { createUserColumns }
