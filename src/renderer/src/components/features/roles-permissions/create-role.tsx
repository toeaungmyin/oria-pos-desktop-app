import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { CreateRoleForm } from './components'

function RoleCreate(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/roles-permissions">
          <ArrowLeft />
          Roles & permissions
        </Link>
      </Button>

      <PageHeader
        title="Create role"
        description="Group permissions into a role you can assign to team members."
      />

      <CreateRoleForm />
    </div>
  )
}

export default RoleCreate
