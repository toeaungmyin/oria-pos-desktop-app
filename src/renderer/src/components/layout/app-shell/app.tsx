import * as React from 'react'

import { cn } from '@/lib/utils'

type AppShellProps = React.ComponentProps<'div'> & {
  /** Navigation rail, typically an `AppSidebar`. */
  sidebar?: React.ReactNode
  /** Top command bar, typically an `AppHeader`. */
  header?: React.ReactNode
}

/**
 * Top-level authenticated layout frame. Owns the full-height two-column grid
 * (Mica Alt rail + Mica content pane) and the single scroll region for page
 * content. Composition only — `sidebar`, `header`, and page content are slots.
 *
 * Sidebar width can be tuned per-screen via the `--app-sidebar-width` CSS var.
 */
function AppShell({ className, sidebar, header, children, ...props }: AppShellProps) {
  return (
    <div
      data-slot="app-shell"
      className={cn(
        'grid h-screen grid-cols-1 overflow-hidden bg-background md:grid-cols-[var(--app-sidebar-width,15rem)_1fr]',
        className
      )}
      {...props}
    >
      {sidebar}
      <div className="flex min-w-0 min-h-0 flex-col fluent-mica">
        {header}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

export { AppShell }
