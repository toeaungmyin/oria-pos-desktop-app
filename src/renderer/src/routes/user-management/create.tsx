import { createFileRoute } from '@tanstack/react-router'

import UserCreate from '@/components/features/user-management/create'

export const Route = createFileRoute('/user-management/create')({
  component: UserCreate
})
