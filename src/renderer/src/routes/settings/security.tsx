import { createFileRoute } from '@tanstack/react-router'
import * as React from 'react'

import Security from '@renderer/components/features/settings/security/index'

export const Route = createFileRoute('/settings/security')({
  component: SecurityPage
})

function SecurityPage(): React.ReactNode {
  return <Security />
}


