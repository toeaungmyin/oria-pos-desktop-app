import { createFileRoute } from '@tanstack/react-router'
import StockWorkspace from '@/components/features/inventory/stock'

export const Route = createFileRoute('/inventory/stock')({
  component: StockWorkspace
})
