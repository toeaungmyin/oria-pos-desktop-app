import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { CreatePermissionForm } from './components'

function PermissionCreate(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/roles-permissions">
          <ArrowLeft />
          Roles & permissions
        </Link>
      </Button>

      <PageHeader
        title="Create permission"
        description="Define a capability using dot notation, e.g. user.create or sale.refund."
      />

      <CreatePermissionForm />
    </div>
  )
}

export default PermissionCreate
