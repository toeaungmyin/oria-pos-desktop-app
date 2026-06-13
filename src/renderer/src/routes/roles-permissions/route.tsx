import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'

export const Route = createFileRoute('/roles-permissions')({
  component: RolesPermissionsLayout
})

function RolesPermissionsLayout(): React.ReactNode {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
