import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/purchase-orders')({
  component: PurchaseOrdersPage
})

function PurchaseOrdersPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Purchase Orders</h1>
      <p className="text-body text-muted-foreground">
        Procurement management and incoming inventory reception coming soon.
      </p>
    </div>
  )
}
