import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { EditForm } from './components'
import { useUserShow } from './hooks'

type UserEditProps = {
  userId: string
}

/** Edit user screen — loads the user by ID and renders the edit form. */
function UserEdit({ userId }: UserEditProps): React.ReactNode {
  const { user, error, isLoading } = useUserShow({ id: userId })

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load user')
    }
  }, [error])

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/user-management">
          <ArrowLeft />
          User management
        </Link>
      </Button>

      {isLoading ? (
        <>
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="rounded-lg border bg-card p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ))}
              <div className="space-y-2 sm:col-span-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          </div>
        </>
      ) : error ? (
        <div className="rounded-lg border border-border/50 bg-card p-6 text-center text-muted-foreground">
          Failed to load user details. Please try again.
        </div>
      ) : user ? (
        <>
          <PageHeader
            title={`Edit ${user.name}`}
            description="Update account details and access credentials."
          />
          <EditForm user={user} />
        </>
      ) : null}
    </div>
  )
}

export default UserEdit
