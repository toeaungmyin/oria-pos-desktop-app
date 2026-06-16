import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/products')({
  component: ProductsPage
})

function ProductsPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Products & Variants</h1>
      <p className="text-body text-muted-foreground">Product templates and variant listings coming soon.</p>
    </div>
  )
}
