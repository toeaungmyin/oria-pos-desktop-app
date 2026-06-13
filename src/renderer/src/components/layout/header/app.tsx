import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * Top command bar for the content pane. A thin flex container that composes
 * header building blocks (`HeaderSearch`, `HeaderActions`, …) supplied as
 * children. Use `HeaderActions` to push trailing controls to the right edge.
 */
function AppHeader({ className, children, ...props }: React.ComponentProps<'header'>) {
  return (
    <header
      data-slot="app-header"
      className={cn('flex h-14 shrink-0 items-center gap-3 border-b border-border px-4', className)}
      {...props}
    >
      {children}
    </header>
  )
}

export { AppHeader }
