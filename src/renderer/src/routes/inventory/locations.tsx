import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/inventory/locations')({
  component: LocationsPage
})

function LocationsPage(): React.ReactNode {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-title text-foreground">Locations</h1>
      <p className="text-body text-muted-foreground">
        Stores and warehouse location settings coming soon.
      </p>
    </div>
  )
}
