import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { LoaderCircle, UserPlus, Users } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@renderer/components/features/design/empty-state'

import type { SortingState } from '@tanstack/react-table'
import type { UserDTO } from '@shared/user/types'

import { createUserColumns } from './columns'

type UsersTableProps = {
  users: UserDTO[]
  isLoading: boolean
  error: string | null
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  sorting: SortingState
  onSortingChange: React.Dispatch<React.SetStateAction<SortingState>>
  pagination: { pageIndex: number; pageSize: number }
  onPaginationChange: React.Dispatch<React.SetStateAction<{ pageIndex: number; pageSize: number }>>
  total: number
  onChanged: () => void
}

function UsersTable({
  users,
  isLoading,
  error,
  searchQuery,
  onSearchQueryChange,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  total,
  onChanged
}: UsersTableProps): React.ReactNode {
  const columns = React.useMemo(
    () => createUserColumns({ onUserRemoved: onChanged }),
    [onChanged]
  )

  if (isLoading && users.length === 0) {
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
          <Button variant="outline" size="sm" onClick={onChanged}>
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
      searchQuery={searchQuery}
      onSearchQueryChange={onSearchQueryChange}
      isLoading={isLoading}
      sorting={sorting}
      onSortingChange={onSortingChange}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      pageCount={Math.ceil(total / pagination.pageSize)}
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
