import * as React from 'react'
import { type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

type EmptyStateProps = React.ComponentProps<'div'> & {
  icon?: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
}

function EmptyState({
  className,
  icon: Icon,
  title,
  description,
  action,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center',
        className
      )}
      {...props}
    >
      {Icon ? (
        <span className="flex size-12 items-center justify-center rounded-4xl bg-muted text-muted-foreground">
          <Icon className="size-6" />
        </span>
      ) : null}
      <div className="space-y-1">
        <p className="text-body-strong text-foreground">{title}</p>
        {description ? (
          <p className="mx-auto max-w-sm text-body text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}

export { EmptyState }
