import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, LockKeyhole, Shield } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@renderer/components/features/design/page-header'
import { ChangePasswordCard } from './change-password-card'
import { MfaSetupCard } from './mfa-setup-card'

export function Security(): React.ReactNode {
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/settings">
          <ArrowLeft />
          Settings
        </Link>
      </Button>

      <PageHeader
        title="Security settings"
        description="Configure your account's login security parameters including password policies and MFA status."
      />

      <Tabs defaultValue="password" className="w-full">
        <TabsList>
          <TabsTrigger value="password">
            <LockKeyhole className="size-4" />
            Password
          </TabsTrigger>
          <TabsTrigger value="mfa">
            <Shield className="size-4" />
            Two-factor authentication
          </TabsTrigger>
        </TabsList>

        <TabsContent value="password">
          <ChangePasswordCard />
        </TabsContent>

        <TabsContent value="mfa">
          <MfaSetupCard />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Security
