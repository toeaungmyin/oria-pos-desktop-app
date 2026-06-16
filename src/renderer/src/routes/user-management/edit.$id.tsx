import { createFileRoute } from '@tanstack/react-router'

import UserEdit from '@/components/features/user-management/edit'

export const Route = createFileRoute('/user-management/edit/$id')({
  component: UserEditRoute
})

function UserEditRoute(): React.ReactNode {
  const { id } = Route.useParams()
  return <UserEdit userId={id} />
}
