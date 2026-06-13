import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { LoaderCircle, UserPlus, Users } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@renderer/components/features/design/empty-state'

import { useUsers } from '../hooks'
import { createUserColumns } from './columns'

function UsersTable(): React.ReactNode {
  const { users, error, isLoading, refresh } = useUsers()

  const columns = React.useMemo(
    () => createUserColumns({ onUserRemoved: () => void refresh() }),
    [refresh]
  )

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 max-w-sm rounded-md" />
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-fluent-rest">
          <div className="space-y-0 divide-y divide-border">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-6 py-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load users</AlertTitle>
        <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void refresh()}>
            <LoaderCircle className={isLoading ? 'animate-spin' : undefined} />
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <DataTable
      columns={columns}
      data={users}
      enableSearch
      searchPlaceholder="Search users"
      emptyMessage="No users match your search."
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={Users}
          title="No users yet"
          description="Create your first account to start building the team roster."
          action={
            <Button size="sm" asChild>
              <Link to="/user-management/create">
                <UserPlus />
                Add user
              </Link>
            </Button>
          }
        />
      }
    />
  )
}

export { UsersTable }
