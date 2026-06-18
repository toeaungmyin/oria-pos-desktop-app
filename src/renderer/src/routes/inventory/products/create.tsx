import { createFileRoute } from '@tanstack/react-router'
import ProductCreate from '@/components/features/inventory/product/create'

export const Route = createFileRoute('/inventory/products/create')({
  component: ProductCreate
})
