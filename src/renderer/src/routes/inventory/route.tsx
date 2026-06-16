import { createFileRoute, Outlet } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'

export const Route = createFileRoute('/inventory')({
  component: InventoryLayout
})

function InventoryLayout(): React.ReactNode {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}
