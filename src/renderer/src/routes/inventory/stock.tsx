import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/stock')({
  component: StockPage
})

function StockPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Stock Levels</h1>
      <p className="text-body text-muted-foreground">
        Location-wise inventory tracking, reorder thresholds, and reservations coming soon.
      </p>
    </div>
  )
}
