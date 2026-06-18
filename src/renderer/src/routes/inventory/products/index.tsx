import { createFileRoute } from '@tanstack/react-router'
import ProductWorkspace from '@/components/features/inventory/product'

export const Route = createFileRoute('/inventory/products/')({
  component: ProductWorkspace
})
