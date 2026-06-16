import type { LucideIcon } from 'lucide-react'
import {
  Barcode,
  Boxes,
  Building2,
  FolderOpen,
  MapPin,
  Package,
  ShoppingBag,
  SlidersHorizontal,
  Truck
} from 'lucide-react'

export type InventoryModuleCategory = 'catalog' | 'operations' | 'procurement' | 'configuration'

export type InventoryModule = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  category: InventoryModuleCategory
  to?: string
  enabled: boolean
  badge?: string
}

export const INVENTORY_MODULE_CATEGORY_ORDER: InventoryModuleCategory[] = [
  'catalog',
  'operations',
  'procurement',
  'configuration'
]

export const INVENTORY_MODULE_CATEGORIES: Record<
  InventoryModuleCategory,
  { label: string; description: string }
> = {
  catalog: {
    label: 'Catalog & Products',
    description: 'Manage products, variants, barcode mappings, and categories.'
  },
  operations: {
    label: 'Operations & Stock Control',
    description: 'Track stock levels, perform adjustments, and document transfers.'
  },
  procurement: {
    label: 'Procurement & Purchasing',
    description: 'Manage vendors and track purchase orders.'
  },
  configuration: {
    label: 'Configuration',
    description: 'Manage physical locations, warehouses, and settings.'
  }
}

/** Registry of inventory sub-modules pointing to CRUD routes. */
export const INVENTORY_MODULES: InventoryModule[] = [
  {
    id: 'products',
    title: 'Products & Variants',
    description: 'Manage product templates, create variant attributes, and list items.',
    icon: Package,
    category: 'catalog',
    to: '/inventory/products',
    enabled: true
  },
  {
    id: 'categories',
    title: 'Categories',
    description: 'Manage hierarchical grouping of products.',
    icon: FolderOpen,
    category: 'catalog',
    to: '/inventory/categories',
    enabled: true
  },
  {
    id: 'barcode-mappings',
    title: 'Barcode Mappings',
    description: 'Associate and map scanning barcodes to product variants.',
    icon: Barcode,
    category: 'catalog',
    enabled: false,
    badge: 'Coming soon'
  },
  {
    id: 'stock-levels',
    title: 'Stock Levels',
    description: 'View and track on-hand, reorder, and reserved stock per location.',
    icon: Boxes,
    category: 'operations',
    to: '/inventory/stock',
    enabled: true
  },
  {
    id: 'adjustments',
    title: 'Stock Adjustments',
    description: 'Perform manual stock overrides, theft, spoilage, or count updates.',
    icon: SlidersHorizontal,
    category: 'operations',
    to: '/inventory/adjustments',
    enabled: true
  },
  {
    id: 'transfers',
    title: 'Stock Transfers',
    description: 'Document and execute inventory transfers between locations.',
    icon: Truck,
    category: 'operations',
    to: '/inventory/transfers',
    enabled: true
  },
  {
    id: 'suppliers',
    title: 'Suppliers',
    description: 'Manage procurement vendor contact details, terms, and lead times.',
    icon: Building2,
    category: 'procurement',
    to: '/inventory/suppliers',
    enabled: true
  },
  {
    id: 'purchase-orders',
    title: 'Purchase Orders',
    description: 'Create procurement headers, track expected dates, and receive items.',
    icon: ShoppingBag,
    category: 'procurement',
    to: '/inventory/purchase-orders',
    enabled: true
  },
  {
    id: 'locations',
    title: 'Locations',
    description: 'Define stores, warehouses, and physical stock spaces.',
    icon: MapPin,
    category: 'configuration',
    to: '/inventory/locations',
    enabled: true
  }
]
