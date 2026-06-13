import { createFileRoute } from '@tanstack/react-router'

import RoleCreate from '@/components/features/roles-permissions/create-role'

export const Route = createFileRoute('/roles-permissions/create-role')({
  component: RoleCreate
})
