import { createFileRoute } from '@tanstack/react-router'
import LocationWorkspace from '@/components/features/inventory/location'

export const Route = createFileRoute('/inventory/locations')({
  component: LocationWorkspace
})
