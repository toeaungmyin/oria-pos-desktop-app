import * as React from 'react'
import { Search } from 'lucide-react'

import type { PermissionDTO } from '@shared/permission/types'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type PermissionPickerProps = {
  permissions: PermissionDTO[]
  selectedIds: string[]
  onToggle: (permissionId: string, checked: boolean) => void
  disabled?: boolean
  isLoading?: boolean
  emptyMessage?: string
  searchPlaceholder?: string
}

function matchesPermissionQuery(permission: PermissionDTO, query: string): boolean {
  const haystack = [permission.name, permission.description ?? ''].join(' ').toLowerCase()

  return haystack.includes(query)
}

function PermissionPicker({
  permissions,
  selectedIds,
  onToggle,
  disabled = false,
  isLoading = false,
  emptyMessage = 'No permissions defined yet.',
  searchPlaceholder = 'Search permissions'
}: PermissionPickerProps): React.ReactNode {
  const [query, setQuery] = React.useState('')
  const normalizedQuery = query.trim().toLowerCase()

  const filteredPermissions = React.useMemo(() => {
    if (!normalizedQuery) {
      return permissions
    }

    return permissions.filter((permission) => matchesPermissionQuery(permission, normalizedQuery))
  }, [permissions, normalizedQuery])

  if (isLoading) {
    return <p className="text-caption text-muted-foreground">Loading permissions…</p>
  }

  if (permissions.length === 0) {
    return <p className="text-caption text-muted-foreground">{emptyMessage}</p>
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={searchPlaceholder}
            value={query}
            disabled={disabled}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <p className="text-caption text-muted-foreground">
          {selectedIds.length} selected
          {normalizedQuery ? ` · ${filteredPermissions.length} shown` : null}
        </p>
      </div>

      <div className="fluent-card-rest max-h-56 space-y-1 overflow-y-auto rounded-md p-2">
        {filteredPermissions.length === 0 ? (
          <p className="py-6 text-center text-caption text-muted-foreground">
            No permissions match your search.
          </p>
        ) : (
          filteredPermissions.map((permission) => {
            const checked = selectedIds.includes(permission.id)

            return (
              <label
                key={permission.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-md p-2 transition-colors duration-150 ease-fluent',
                  'hover:bg-muted'
                )}
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={(value) => onToggle(permission.id, value === true)}
                />
                <span className="min-w-0 space-y-0.5">
                  <span className="block font-mono text-caption text-foreground">
                    {permission.name}
                  </span>
                  {permission.description ? (
                    <span className="block text-caption text-muted-foreground">
                      {permission.description}
                    </span>
                  ) : null}
                </span>
              </label>
            )
          })
        )}
      </div>
    </div>
  )
}

export { PermissionPicker }
