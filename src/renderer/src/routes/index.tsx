import { createFileRoute, Link } from '@tanstack/react-router'

import { AppLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/')({
  component: HomePage
})

function HomePage(): React.ReactNode {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-title text-foreground">Dashboard</h1>
          <p className="text-body text-muted-foreground">
            Welcome to Northwind POS. Use the sidebar to navigate between workspaces.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6 shadow-fluent-rest">
            <h2 className="text-subtitle text-foreground">Settings</h2>
            <p className="mt-2 text-body text-muted-foreground">
              Configure administration and security modules. User management verifies the full IPC
              pipeline from renderer to database.
            </p>
            <Button className="mt-4" asChild>
              <Link to="/settings">Open settings</Link>
            </Button>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-fluent-rest">
            <h2 className="text-subtitle text-foreground">Design system</h2>
            <p className="mt-2 text-body text-muted-foreground">
              Review Fluent 2 components, tokens, and POS patterns before building feature screens.
            </p>
            <Button className="mt-4" variant="outline" asChild>
              <Link to="/design">Open design system</Link>
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
