import { useNavigate, useRouterState } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'

import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  AppHeader,
  AppShell,
  AppSidebar,
  HeaderActions,
  HeaderNotification,
  HeaderSearch,
  HeaderUserMenu,
  SidebarNav,
  SidebarNavGroup,
  SidebarNavItem
} from '@/components/layout'
import { useAuth } from '@/hooks/use-auth'
import { NAV_ITEMS } from '@/lib/nav-items'
import appIcon from '@resources/icon.png'

type AppLayoutProps = {
  children: React.ReactNode
}

function getInitials(name: string): string {
  const parts = name.split(' ').filter(Boolean)
  const initials = parts.slice(0, 2).map((part) => part[0])
  return (initials.join('') || name.slice(0, 2)).toUpperCase()
}

/** Authenticated application shell shared across all workspace routes. */
function AppLayout({ children }: AppLayoutProps): React.ReactNode {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { user, logout } = useAuth()

  const displayName = user?.name ?? 'Account'
  const primaryRole = user?.roles[0]

  const handleSignOut = async (): Promise<void> => {
    await logout()
    navigate({ to: '/login' })
  }

  const userMenu = (
    <HeaderUserMenu
      name={displayName}
      role={primaryRole}
      initials={getInitials(displayName)}
      email={user?.email ?? user?.username}
    >
      <DropdownMenuItem
        variant="destructive"
        onSelect={(event) => {
          event.preventDefault()
          void handleSignOut()
        }}
      >
        <LogOut />
        Sign out
      </DropdownMenuItem>
    </HeaderUserMenu>
  )

  return (
    <AppShell
      sidebar={
        <AppSidebar
          brand={
            <>
              <img
                src={appIcon}
                alt="Northwind POS Logo"
                className="size-7 rounded-md object-contain"
              />
              <span className="text-body-strong text-sidebar-foreground">Northwind POS</span>
            </>
          }
          footer={<div className="flex items-center gap-3">{userMenu}</div>}
        >
          <SidebarNav>
            <SidebarNavGroup label="Workspace">
              {NAV_ITEMS.map((item) => (
                <SidebarNavItem
                  key={item.key}
                  icon={item.icon}
                  badge={item.badge}
                  active={pathname === item.key}
                  disabled={!item.enabled}
                  onClick={() => {
                    if (item.enabled && item.to) {
                      navigate({ to: item.to })
                    }
                  }}
                >
                  {item.label}
                </SidebarNavItem>
              ))}
            </SidebarNavGroup>
          </SidebarNav>
        </AppSidebar>
      }
      header={
        <AppHeader>
          <HeaderSearch />
          <HeaderActions>
            <HeaderNotification count={3} />
            {userMenu}
          </HeaderActions>
        </AppHeader>
      }
    >
      {children}
    </AppShell>
  )
}

export { AppLayout }
