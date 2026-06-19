import { createFileRoute } from '@tanstack/react-router'
import SupplierWorkspace from '@/components/features/inventory/supplier'

export const Route = createFileRoute('/inventory/suppliers')({
  component: SupplierWorkspace
})
