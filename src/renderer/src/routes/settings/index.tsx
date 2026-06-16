import { createFileRoute } from '@tanstack/react-router'

import SettingsWorkspace from '@/components/features/settings'

export const Route = createFileRoute('/settings/')({
  component: SettingsWorkspace
})
