import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * Right-aligned cluster for header controls (notifications, user menu, quick
 * actions). The `ml-auto` keeps it pinned to the trailing edge of `AppHeader`.
 */
function HeaderActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="header-actions"
      className={cn('ml-auto flex items-center gap-1', className)}
      {...props}
    />
  )
}

export { HeaderActions }
