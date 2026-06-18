import * as React from 'react'
import { DecimalsArrowRight } from 'lucide-react'
import { toast } from 'sonner'

import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useSettingsStore } from '@/stores/settings-store'

export function SubunitsSetting(): React.ReactNode {
  const { settings, updateSettings, isLoading, error } = useSettingsStore()
  const value = settings?.use_subunits ?? true

  const handleValueChange = async (val: boolean): Promise<void> => {
    if (val === value) return
    const success = await updateSettings({ use_subunits: val })
    if (success) {
      const stateLabel = val ? 'enabled' : 'disabled'
      toast.success(`Currency subunits ${stateLabel} successfully.`)
    } else {
      toast.error(error || 'Failed to update currency subunits configuration.')
    }
  }

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card p-4 shadow-sm transition-all duration-150 ease-fluent">
        <div className="flex items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <DecimalsArrowRight className="size-5" />
          </div>
          <div className="space-y-0.5">
            <Label
              htmlFor="settings-use-subunits"
              className="text-sm font-semibold text-foreground"
            >
              Use Currency Subunits
            </Label>
            <p className="text-xs text-muted-foreground">
              Prices will be displayed as subunits (e.g., 1.00 {settings?.currency} as 100).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="settings-use-subunits"
            disabled={isLoading}
            checked={value}
            onCheckedChange={handleValueChange}
          />
        </div>
      </div>
    </form>
  )
}
