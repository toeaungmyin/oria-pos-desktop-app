import * as React from 'react'

import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

type AppSidebarProps = React.ComponentProps<'aside'> & {
  /** Branding region rendered at the top of the rail (logo + product name). */
  brand?: React.ReactNode
  /** Persistent region pinned to the bottom (e.g. signed-in user). */
  footer?: React.ReactNode
}

/**
 * Mica Alt navigation rail. Owns only the sidebar chrome and scroll behaviour;
 * navigation content is supplied as children so each app area can compose its
 * own `SidebarNav` structure.
 */
function AppSidebar({ className, brand, footer, children, ...props }: AppSidebarProps) {
  return (
    <aside
      data-slot="app-sidebar"
      className={cn('hidden h-full min-h-0 flex-col fluent-mica-alt md:flex', className)}
      {...props}
    >
      {brand ? (
        <>
          <div className="flex h-14 shrink-0 items-center gap-2 px-4">{brand}</div>
          <Separator className="bg-sidebar-border" />
        </>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto p-2">{children}</div>

      {footer ? (
        <>
          <Separator className="bg-sidebar-border" />
          <div className="shrink-0 p-3">{footer}</div>
        </>
      ) : null}
    </aside>
  )
}

export { AppSidebar }
