import { createFileRoute } from '@tanstack/react-router'

import RolesPermissions from '@/components/features/roles-permissions'

export const Route = createFileRoute('/roles-permissions/')({
  component: RolesPermissions
})
