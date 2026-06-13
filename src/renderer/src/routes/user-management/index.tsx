import { createFileRoute } from '@tanstack/react-router'

import UserManagement from '@/components/features/user-management'

export const Route = createFileRoute('/user-management/')({
  component: UserManagement
})
