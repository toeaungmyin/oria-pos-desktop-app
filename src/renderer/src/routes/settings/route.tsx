import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'

export const Route = createFileRoute('/settings')({
  component: SettingsLayout
})

function SettingsLayout(): React.ReactNode {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
