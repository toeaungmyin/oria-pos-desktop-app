import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@renderer/components/features/design/page-header'

import { PermissionsTable, RolesTable } from './components'

function RolesPermissionsHeaderActions({ tab }: { tab: string }): React.ReactNode {
  if (tab === 'permissions') {
    return (
      <Button asChild>
        <Link to="/roles-permissions/create-permission">
          <Plus />
          Add permission
        </Link>
      </Button>
    )
  }

  return (
    <Button asChild>
      <Link to="/roles-permissions/create-role">
        <Plus />
        Add role
      </Link>
    </Button>
  )
}

/** Roles & permissions screen — manage RBAC from the settings navigation dashboard. */
function RolesPermissions(): React.ReactNode {
  const [tab, setTab] = React.useState('roles')

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/settings">
          <ArrowLeft />
          Settings
        </Link>
      </Button>

      <PageHeader
        title="Roles & permissions"
        description="Define capabilities, group them into roles, and control workspace access."
        actions={<RolesPermissionsHeaderActions tab={tab} />}
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <RolesTable />
        </TabsContent>

        <TabsContent value="permissions">
          <PermissionsTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default RolesPermissions
