import * as React from 'react'
import { LoaderCircle } from 'lucide-react'

import { useSettingsStore } from '@/stores/settings-store'
import { LanguageSetting } from './language-setting'
import { CurrencySetting } from './currency-setting'
import { SubunitsSetting } from './subunits-setting'
import { ThemeSetting } from './theme-setting'

export default function ConfigurationForm(): React.ReactNode {
  const { settings, isLoading } = useSettingsStore()

  if (isLoading && !settings) {
    return (
      <div className="flex h-48 items-center justify-center">
        <LoaderCircle className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="w-full max-w-3xl space-y-8">
      {/* Section: Time & language */}
      <div className="space-y-3">
        <div className="space-y-2">
          <LanguageSetting />
          <CurrencySetting />
          <SubunitsSetting />
        </div>
      </div>

      {/* Section: Personalization */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground px-1">
          Personalization
        </h3>
        <div className="space-y-2">
          <ThemeSetting />
        </div>
      </div>
    </div>
  )
}
