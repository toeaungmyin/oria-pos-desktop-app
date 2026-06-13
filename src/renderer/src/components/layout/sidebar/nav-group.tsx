import * as React from 'react'

import { cn } from '@/lib/utils'

type SidebarNavGroupProps = React.ComponentProps<'div'> & {
  /** Optional sentence-case section label shown above the grouped items. */
  label?: React.ReactNode
}

/** Groups related `SidebarNavItem`s under an optional section label. */
function SidebarNavGroup({ className, label, children, ...props }: SidebarNavGroupProps) {
  return (
    <div
      data-slot="sidebar-nav-group"
      role="group"
      className={cn('flex flex-col gap-1 py-1', className)}
      {...props}
    >
      {label ? (
        <p className="px-3 pt-1 pb-0.5 text-caption font-semibold text-muted-foreground">{label}</p>
      ) : null}
      {children}
    </div>
  )
}

export { SidebarNavGroup }
