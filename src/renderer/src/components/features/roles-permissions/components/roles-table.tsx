import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { KeyRound, Plus } from 'lucide-react'
import { toast } from 'sonner'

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

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load roles')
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
                <Skeleton className="h-4 w-1/3" />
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
      data={error ? [] : roles}
      enableSearch
      searchPlaceholder="Search roles"
      emptyMessage={error ? 'Failed to load roles.' : 'No roles match your search.'}
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={KeyRound}
          title={error ? 'Failed to load' : 'No roles yet'}
          description={error ? 'An error occurred while fetching roles.' : 'Create your first role to group permissions for your team.'}
          action={
            <Button size="sm" asChild={!error} onClick={error ? () => void refresh() : undefined}>
              {error ? (
                'Try again'
              ) : (
                <Link to="/roles-permissions/create-role">
                  <Plus />
                  Add role
                </Link>
              )}
            </Button>
          }
        />
      }
    />
  )
}

export { RolesTable }
