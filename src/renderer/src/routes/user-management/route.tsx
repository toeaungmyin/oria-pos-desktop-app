import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'

export const Route = createFileRoute('/user-management')({
  component: UserManagementLayout
})

function UserManagementLayout(): React.ReactNode {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
