import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { CreateForm } from './components'

/** Create user screen — form backed by the user module store API. */
function UserCreate(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/user-management">
          <ArrowLeft />
          User management
        </Link>
      </Button>

      <PageHeader
        title="Create New Account"
        description="Set up a new user profile and access credentials."
      />

      <CreateForm />
    </div>
  )
}

export default UserCreate
