import * as React from 'react'

import { cn } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { SidebarNav, type SidebarNavItem } from '@renderer/components/features/design/sidebar-nav'

type AppShellUser = {
  name: string
  role: string
  initials: string
}

type AppShellProps = Omit<React.ComponentProps<'div'>, 'onSelect'> & {
  brand: React.ReactNode
  navItems: SidebarNavItem[]
  activeKey?: string
  onSelect?: (key: string) => void
  user?: AppShellUser
  topbar?: React.ReactNode
  children: React.ReactNode
}

function AppShell({
  className,
  brand,
  navItems,
  activeKey,
  onSelect,
  user,
  topbar,
  children,
  ...props
}: AppShellProps) {
  return (
    <div
      data-slot="app-shell"
      className={cn(
        'grid h-full grid-cols-1 overflow-hidden rounded-lg border border-border bg-background md:grid-cols-[15rem_1fr]',
        className
      )}
      {...props}
    >
      {/* Mica Alt sidebar */}
      <aside className="hidden flex-col fluent-mica-alt md:flex">
        <div className="flex h-14 items-center gap-2 px-4">{brand}</div>
        <Separator className="bg-sidebar-border" />
        <div className="flex-1 overflow-y-auto p-2">
          <SidebarNav items={navItems} activeKey={activeKey} onSelect={onSelect} />
        </div>
        {user ? (
          <>
            <Separator className="bg-sidebar-border" />
            <div className="flex items-center gap-3 p-3">
              <Avatar className="size-8">
                <AvatarFallback className="bg-sidebar-primary/15 text-sidebar-primary">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-sidebar-foreground">{user.name}</p>
                <p className="truncate text-caption text-muted-foreground">{user.role}</p>
              </div>
            </div>
          </>
        ) : null}
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-col fluent-mica">
        <header className="flex h-14 items-center gap-3 border-b border-border px-4">
          {topbar}
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}

export { AppShell, type AppShellUser }
