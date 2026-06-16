import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  LayoutDashboard,
  Package,
  Palette,
  Receipt,
  Settings,
  ShoppingCart,
  Users
} from 'lucide-react'

export type NavItem = {
  key: string
  label: string
  icon: LucideIcon
  enabled: boolean
  badge?: number
  to?: '/' | '/design' | '/settings' | '/inventory'
}

export const NAV_ITEMS: NavItem[] = [
  { key: '/', label: 'Dashboard', icon: LayoutDashboard, to: '/', enabled: true },
  { key: '/register', label: 'Register', icon: ShoppingCart, enabled: false },
  { key: '/inventory', label: 'Inventory', icon: Package, to: '/inventory', enabled: true },
  { key: '/orders', label: 'Orders', icon: Receipt, badge: 12, enabled: false },
  { key: '/customers', label: 'Customers', icon: Users, enabled: false },
  { key: '/reports', label: 'Reports', icon: BarChart3, enabled: false },
  { key: '/settings', label: 'Settings', icon: Settings, to: '/settings', enabled: true },
  { key: '/design', label: 'Design system', icon: Palette, to: '/design', enabled: true }
]
