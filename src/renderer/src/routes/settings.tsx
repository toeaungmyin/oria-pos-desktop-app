import { createFileRoute } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'
import SettingsWorkspace from '@/components/features/settings'

export const Route = createFileRoute('/settings')({
  component: SettingsPage
})

function SettingsPage(): React.ReactNode {
  return (
    <AppLayout>
      <SettingsWorkspace />
    </AppLayout>
  )
}
