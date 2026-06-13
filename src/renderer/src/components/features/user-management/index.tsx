import { Link } from '@tanstack/react-router'
import { ArrowLeft, UserPlus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { UsersTable } from './components'

/** User management screen — accessed from the settings navigation dashboard. */
function UserManagement(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/settings">
          <ArrowLeft />
          Settings
        </Link>
      </Button>

      <PageHeader
        title="User management"
        description="Review registered accounts, search by email, and manage user access from one roster."
        actions={
          <Button asChild>
            <Link to="/user-management/create">
              <UserPlus />
              Add user
            </Link>
          </Button>
        }
      />

      <UsersTable />
    </div>
  )
}

export default UserManagement
