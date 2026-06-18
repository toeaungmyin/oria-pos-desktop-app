import { createFileRoute, Link } from '@tanstack/react-router'
import * as React from 'react'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import ConfigurationForm from '@renderer/components/features/settings/configuration/index'

export const Route = createFileRoute('/settings/configuration')({
  component: ConfigurationPage
})

function ConfigurationPage(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/settings">
          <ArrowLeft />
          Settings
        </Link>
      </Button>

      <PageHeader
        title="App configuration"
        description="Configure localization preferences, transaction currency, and display themes."
      />

      <ConfigurationForm />
    </div>
  )
}
