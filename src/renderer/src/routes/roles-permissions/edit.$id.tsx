import { createFileRoute } from '@tanstack/react-router'

import RoleEdit from '@/components/features/roles-permissions/edit-role'

export const Route = createFileRoute('/roles-permissions/edit/$id')({
  component: RoleEditRoute
})

function RoleEditRoute(): React.ReactNode {
  const { id } = Route.useParams()

  return <RoleEdit id={id} />
}
