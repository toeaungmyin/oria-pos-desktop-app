import { Link } from '@tanstack/react-router'
import { ArrowLeft, LoaderCircle } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { EditRoleForm } from './components'
import { useRoleShow } from './hooks'

type RoleEditProps = {
  id: string
}

function RoleEdit({ id }: RoleEditProps): React.ReactNode {
  const { role, error, isLoading, refresh } = useRoleShow(id)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" className="w-fit" asChild>
          <Link to="/roles-permissions">
            <ArrowLeft />
            Roles & permissions
          </Link>
        </Button>

        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>

        <Card className="w-full">
          <CardContent className="pt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <Skeleton className="h-10 rounded-md" />
              <Skeleton className="h-20 rounded-md sm:col-span-2" />
              <Skeleton className="h-40 rounded-md sm:col-span-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !role) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" className="w-fit" asChild>
          <Link to="/roles-permissions">
            <ArrowLeft />
            Roles & permissions
          </Link>
        </Button>

        <Alert variant="destructive">
          <AlertTitle>Unable to load role</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error ?? 'Role not found.'}</span>
            <Button variant="outline" size="sm" onClick={() => void refresh()}>
              <LoaderCircle className={isLoading ? 'animate-spin' : undefined} />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/roles-permissions">
          <ArrowLeft />
          Roles & permissions
        </Link>
      </Button>

      <PageHeader
        title="Edit role"
        description={`Update ${role.name} and its assigned permissions.`}
      />

      <EditRoleForm role={role} />
    </div>
  )
}

export default RoleEdit
