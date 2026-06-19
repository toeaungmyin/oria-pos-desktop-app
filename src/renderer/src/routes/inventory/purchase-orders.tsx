import { createFileRoute } from '@tanstack/react-router'
import PurchaseOrderWorkspace from '@/components/features/inventory/purchase-order'

export const Route = createFileRoute('/inventory/purchase-orders')({
  component: PurchaseOrderWorkspace
})
