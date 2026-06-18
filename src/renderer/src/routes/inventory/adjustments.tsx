import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/adjustments')({
  component: AdjustmentsPage
})

function AdjustmentsPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Stock Adjustments</h1>
      <p className="text-body text-muted-foreground">
        Manual overrides, spoilage, theft, and discrepancy log reporting coming soon.
      </p>
    </div>
  )
}
