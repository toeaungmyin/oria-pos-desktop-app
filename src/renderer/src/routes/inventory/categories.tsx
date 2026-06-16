import { createFileRoute } from '@tanstack/react-router'

import CategoryWorkspace from '@/components/features/inventory/category'

export const Route = createFileRoute('/inventory/categories')({
  component: CategoryWorkspace
})
