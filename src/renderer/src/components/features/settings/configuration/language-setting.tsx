import * as React from 'react'
import { Globe } from 'lucide-react'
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

export function LanguageSetting(): React.ReactNode {
  const { settings, updateSettings, isLoading, error } = useSettingsStore()
  const value = settings?.locale ?? 'en-US'

  const handleValueChange = async (val: string): Promise<void> => {
    if (val === value) return
    const success = await updateSettings({ locale: val })
    if (success) {
      const labels: Record<string, string> = {
        'en-US': 'English',
        'my-MM': 'Myanmar'
      }
      const displayVal = labels[val] || val
      toast.success(`Language updated to ${displayVal} successfully.`)
    } else {
      toast.error(error || 'Failed to update language.')
    }
  }

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="flex items-center justify-between rounded-lg border border-border/50 bg-card p-4 shadow-sm transition-all duration-150 ease-fluent">
        <div className="flex items-center gap-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Globe className="size-5" />
          </div>
          <div className="space-y-0.5">
            <Label htmlFor="settings-locale" className="text-sm font-semibold text-foreground">
              Language
            </Label>
            <p className="text-xs text-muted-foreground">
              Choose the language displayed in the application interface.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select disabled={isLoading} value={value} onValueChange={handleValueChange}>
            <SelectTrigger id="settings-locale" className="w-[200px]">
              <SelectValue placeholder="Select locale" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US">English</SelectItem>
              <SelectItem value="my-MM">Myanmar</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </form>
  )
}
