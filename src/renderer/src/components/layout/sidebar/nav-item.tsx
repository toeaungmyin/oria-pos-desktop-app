import * as React from 'react'
import { Slot } from 'radix-ui'
import { type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

type SidebarNavItemProps = React.ComponentProps<'button'> & {
  /** Leading icon for the item. */
  icon?: LucideIcon
  /** Highlights the item and reveals the accent rail indicator. */
  active?: boolean
  /** Trailing count / status badge (e.g. open orders). */
  badge?: React.ReactNode
  /**
   * Render as the single child element instead of a `button` (e.g. a router
   * `Link`). When used, the child owns its inner content.
   */
  asChild?: boolean
}

/** Single navigation entry: accent indicator + icon + label + optional badge. */
function SidebarNavItem({
  className,
  icon: Icon,
  active = false,
  badge,
  asChild = false,
  type,
  children,
  ...props
}: SidebarNavItemProps) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="sidebar-nav-item"
      data-active={active}
      className={cn(
        'group relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium outline-none transition-colors duration-150 ease-fluent',
        'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/40',
        'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      {...(asChild ? {} : { type: type ?? 'button' })}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span
            aria-hidden
            className={cn(
              'absolute left-0 h-5 w-1 rounded-4xl bg-sidebar-primary opacity-0 transition-opacity duration-150 ease-fluent',
              active && 'opacity-100'
            )}
          />
          {Icon ? <Icon className="size-4.5 shrink-0" /> : null}
          <span className="flex-1 truncate text-left">{children}</span>
          {badge != null ? (
            <Badge variant="secondary" className="h-5 px-1.5 text-caption">
              {badge}
            </Badge>
          ) : null}
        </>
      )}
    </Comp>
  )
}

export { SidebarNavItem }
