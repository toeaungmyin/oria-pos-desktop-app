import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { LoaderCircle, Plus, Shield } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@renderer/components/features/design/empty-state'

import { usePermissions } from '../hooks'
import { createPermissionColumns } from './permission-columns'

function PermissionsTable(): React.ReactNode {
  const { permissions, error, isLoading, refresh } = usePermissions()

  const columns = React.useMemo(
    () => createPermissionColumns({ onPermissionChanged: () => void refresh() }),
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
                <Skeleton className="h-4 w-1/2" />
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
        <AlertTitle>Unable to load permissions</AlertTitle>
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
      data={permissions}
      enableSearch
      searchPlaceholder="Search permissions"
      emptyMessage="No permissions match your search."
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={Shield}
          title="No permissions yet"
          description="Define capabilities like user.create before assigning them to roles."
          action={
            <Button size="sm" asChild>
              <Link to="/roles-permissions/create-permission">
                <Plus />
                Add permission
              </Link>
            </Button>
          }
        />
      }
    />
  )
}

export { PermissionsTable }
