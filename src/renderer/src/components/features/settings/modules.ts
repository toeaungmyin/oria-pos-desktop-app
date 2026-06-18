import type { LucideIcon } from 'lucide-react'
import { Database, KeyRound, Receipt, ScrollText, Shield, Store, Users, Settings } from 'lucide-react'

export type SettingModuleCategory = 'setup' | 'administration' | 'security'

export type SettingModule = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  category: SettingModuleCategory
  to?: '/user-management' | '/roles-permissions' | '/settings/security' | '/settings/configuration'
  enabled: boolean
  badge?: string
}

export const SETTING_MODULE_CATEGORY_ORDER: SettingModuleCategory[] = [
  'setup',
  'administration',
  'security'
]

export const SETTING_MODULE_CATEGORIES: Record<
  SettingModuleCategory,
  { label: string; description: string }
> = {
  setup: {
    label: 'Setup',
    description: 'Configure store identity, receipts, and day-one preferences.'
  },
  administration: {
    label: 'Administration',
    description: 'Manage people, roles, and operational controls.'
  },
  security: {
    label: 'Security',
    description: 'Protect access, sessions, and sensitive activity.'
  }
}

/** Central registry for settings navigation cards — add modules here to scale the dashboard. */
export const SETTING_MODULES: SettingModule[] = [
  {
    id: 'user-management',
    title: 'Account Management',
    description: 'Create accounts, manage profiles, and control sign-in access.',
    icon: Users,
    category: 'administration',
    to: '/user-management',
    enabled: true
  },
  {
    id: 'roles-permissions',
    title: 'Roles & Permissions',
    description: 'Define roles, assign capabilities, and restrict workspace access.',
    icon: KeyRound,
    category: 'administration',
    to: '/roles-permissions',
    enabled: true
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Change your account password and enroll in Multi-Factor Authentication (MFA).',
    icon: Shield,
    category: 'security',
    to: '/settings/security',
    enabled: true
  },
  {
    id: 'store-profile',
    title: 'Store profile',
    description: 'Business name, location, currency, and branding defaults.',
    icon: Store,
    category: 'setup',
    enabled: false,
    badge: 'Coming soon'
  },
  {
    id: 'receipt-tax',
    title: 'Receipt & tax',
    description: 'Receipt layout, tax rates, and fiscal compliance options.',
    icon: Receipt,
    category: 'setup',
    enabled: false,
    badge: 'Coming soon'
  },
  {
    id: 'configuration',
    title: 'Configuration',
    description: 'App preferences, device integrations, and advanced hardware settings.',
    icon: Settings,
    category: 'setup',
    to: '/settings/configuration',
    enabled: true
  },
  {
    id: 'backup-restore',
    title: 'Backup & Restore',
    description: 'Export local data and recover from snapshots.',
    icon: Database,
    category: 'administration',
    enabled: false,
    badge: 'Coming soon'
  },
  {
    id: 'audit-log',
    title: 'Audit Log',
    description: 'Review sign-ins, permission changes, and sensitive actions.',
    icon: ScrollText,
    category: 'security',
    enabled: false,
    badge: 'Coming soon'
  }
]
