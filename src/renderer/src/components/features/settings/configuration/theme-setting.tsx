import * as React from 'react'
import { Palette } from 'lucide-react'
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

export function ThemeSetting(): React.ReactNode {
  const { settings, updateSettings, isLoading, error } = useSettingsStore()
  const value = settings?.theme ?? 'system'

  const handleValueChange = async (val: string): Promise<void> => {
    if (val === value) return
    const success = await updateSettings({ theme: val })
    if (success) {
      const labels: Record<string, string> = {
        'light': 'Light Mode',
        'dark': 'Dark Mode',
        'system': 'System Preference'
      }
      const displayVal = labels[val] || val
      toast.success(`Theme updated to ${displayVal} successfully.`)
    } else {
      toast.error(error || 'Failed to update theme.')
    }
  }

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card p-4 shadow-sm transition-all duration-150 ease-fluent">
        <div className="flex items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Palette className="size-5" />
          </div>
          <div className="space-y-0.5">
            <Label htmlFor="settings-theme" className="text-sm font-semibold text-foreground">
              Theme
            </Label>
            <p className="text-xs text-muted-foreground">
              Select your preferred application color theme.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select disabled={isLoading} value={value} onValueChange={handleValueChange}>
            <SelectTrigger id="settings-theme" className="w-[200px]">
              <SelectValue placeholder="Select theme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light Mode</SelectItem>
              <SelectItem value="dark">Dark Mode</SelectItem>
              <SelectItem value="system">System Preference</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </form>
  )
}
