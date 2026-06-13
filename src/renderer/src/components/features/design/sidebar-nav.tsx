import * as React from 'react'
import { type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

export type SidebarNavItem = {
  key: string
  label: string
  icon: LucideIcon
  badge?: string | number
}

type SidebarNavProps = Omit<React.ComponentProps<'nav'>, 'onSelect'> & {
  items: SidebarNavItem[]
  activeKey?: string
  onSelect?: (key: string) => void
}

function SidebarNav({ className, items, activeKey, onSelect, ...props }: SidebarNavProps) {
  return (
    <nav data-slot="sidebar-nav" className={cn('flex flex-col gap-1', className)} {...props}>
      {items.map((item) => {
        const Icon = item.icon
        const isActive = item.key === activeKey
        return (
          <button
            key={item.key}
            type="button"
            data-active={isActive}
            onClick={() => onSelect?.(item.key)}
            className={cn(
              'group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ease-fluent outline-none',
              'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              'focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/40',
              'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground'
            )}
          >
            <span
              className={cn(
                'absolute left-0 h-5 w-1 rounded-4xl bg-sidebar-primary opacity-0 transition-opacity duration-150 ease-fluent',
                isActive && 'opacity-100'
              )}
            />
            <Icon className="size-4.5 shrink-0" />
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge ? (
              <Badge variant="secondary" className="h-5 px-1.5 text-caption">
                {item.badge}
              </Badge>
            ) : null}
          </button>
        )
      })}
    </nav>
  )
}

export { SidebarNav }
