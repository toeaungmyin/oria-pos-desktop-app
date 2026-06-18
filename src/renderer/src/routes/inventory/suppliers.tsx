import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/suppliers')({
  component: SuppliersPage
})

function SuppliersPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Suppliers</h1>
      <p className="text-body text-muted-foreground">
        Supplier contact information and procurement settings coming soon.
      </p>
    </div>
  )
}
