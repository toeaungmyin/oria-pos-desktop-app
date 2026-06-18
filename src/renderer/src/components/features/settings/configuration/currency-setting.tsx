import * as React from 'react'
import { Coins } from 'lucide-react'
import { toast } from 'sonner'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useSettingsStore } from '@/stores/settings-store'

export function CurrencySetting(): React.ReactNode {
  const { settings, updateSettings, isLoading, error } = useSettingsStore()
  const value = settings?.currency ?? 'MMK'

  const handleValueChange = async (val: string): Promise<void> => {
    if (val === value) return
    const success = await updateSettings({ currency: val })
    if (success) {
      const labels: Record<string, string> = {
        'MMK': 'Kyat (MMK)',
        'USD': 'Dollar (USD)'
      }
      const displayVal = labels[val] || val
      toast.success(`Currency updated to ${displayVal} successfully.`)
    } else {
      toast.error(error || 'Failed to update currency.')
    }
  }

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card p-4 shadow-sm transition-all duration-150 ease-fluent">
        <div className="flex items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Coins className="size-5" />
          </div>
          <div className="space-y-0.5">
            <Label htmlFor="settings-currency" className="text-sm font-semibold text-foreground">
              Currency
            </Label>
            <p className="text-xs text-muted-foreground">
              Set the currency used for product prices and transactions.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select disabled={isLoading} value={value} onValueChange={handleValueChange}>
            <SelectTrigger id="settings-currency" className="w-[200px]">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MMK">Kyat (MMK)</SelectItem>
              <SelectItem value="USD">Dollar (USD)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </form>
  )
}
