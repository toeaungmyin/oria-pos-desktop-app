import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { KeyRound, LoaderCircle, Plus } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@renderer/components/features/design/empty-state'

import { useRoles } from '../hooks'
import { createRoleColumns } from './role-columns'

function RolesTable(): React.ReactNode {
  const { roles, error, isLoading, refresh } = useRoles()

  const columns = React.useMemo(
    () => createRoleColumns({ onRoleChanged: () => void refresh() }),
    [refresh]
  )

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 max-w-sm rounded-md" />
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-fluent-rest">
          <div className="space-y-0 divide-y divide-border">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-6 py-4">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/3" />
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
        <AlertTitle>Unable to load roles</AlertTitle>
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
      data={roles}
      enableSearch
      searchPlaceholder="Search roles"
      emptyMessage="No roles match your search."
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={KeyRound}
          title="No roles yet"
          description="Create your first role to group permissions for your team."
          action={
            <Button size="sm" asChild>
              <Link to="/roles-permissions/create-role">
                <Plus />
                Add role
              </Link>
            </Button>
          }
        />
      }
    />
  )
}

export { RolesTable }
