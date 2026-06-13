import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * Vertical navigation container. Renders `SidebarNavGroup` / `SidebarNavItem`
 * children — it intentionally holds no data so it stays router-agnostic.
 */
function SidebarNav({ className, ...props }: React.ComponentProps<'nav'>) {
  return <nav data-slot="sidebar-nav" className={cn('flex flex-col gap-1', className)} {...props} />
}

export { SidebarNav }
