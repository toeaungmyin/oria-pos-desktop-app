import { createFileRoute } from '@tanstack/react-router'
import AdjustmentWorkspace from '@/components/features/inventory/adjustment'

export const Route = createFileRoute('/inventory/adjustments')({
  component: AdjustmentWorkspace
})
