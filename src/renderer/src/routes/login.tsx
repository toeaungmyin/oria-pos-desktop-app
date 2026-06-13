import { createFileRoute } from '@tanstack/react-router'

import Login from '@/components/features/auth/login'

export const Route = createFileRoute('/login')({
  component: Login
})
