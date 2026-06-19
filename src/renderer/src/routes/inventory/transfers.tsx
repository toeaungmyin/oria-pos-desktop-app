import { createFileRoute } from '@tanstack/react-router'
import TransferWorkspace from '@/components/features/inventory/transfer'

export const Route = createFileRoute('/inventory/transfers')({
  component: TransferWorkspace
})
