import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/transfers')({
  component: TransfersPage
})

function TransfersPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Stock Transfers</h1>
      <p className="text-body text-muted-foreground">
        Inter-location stock transfer management coming soon.
      </p>
    </div>
  )
}
