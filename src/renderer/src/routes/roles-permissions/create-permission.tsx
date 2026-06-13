import { createFileRoute } from '@tanstack/react-router'

import PermissionCreate from '@/components/features/roles-permissions/create-permission'

export const Route = createFileRoute('/roles-permissions/create-permission')({
  component: PermissionCreate
})
