import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, Shield } from 'lucide-react'
import { toast } from 'sonner'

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

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load permissions')
    }
  }, [error])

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

  return (
    <DataTable
      columns={columns}
      data={error ? [] : permissions}
      enableSearch
      searchPlaceholder="Search permissions"
      emptyMessage={error ? 'Failed to load permissions.' : 'No permissions match your search.'}
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={Shield}
          title={error ? 'Failed to load' : 'No permissions yet'}
          description={error ? 'An error occurred while fetching permissions.' : 'Define capabilities like user.create before assigning them to roles.'}
          action={
            <Button size="sm" asChild={!error} onClick={error ? () => void refresh() : undefined}>
              {error ? (
                'Try again'
              ) : (
                <Link to="/roles-permissions/create-permission">
                  <Plus />
                  Add permission
                </Link>
              )}
            </Button>
          }
        />
      }
    />
  )
}

export { PermissionsTable }
