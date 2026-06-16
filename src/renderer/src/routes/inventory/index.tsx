import { createFileRoute } from '@tanstack/react-router'

import InventoryWorkspace from '@/components/features/inventory'

export const Route = createFileRoute('/inventory/')({
  component: InventoryWorkspace
})
