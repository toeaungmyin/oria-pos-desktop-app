import * as React from 'react'
import { Bell } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type HeaderNotificationProps = React.ComponentProps<typeof Button> & {
  /** Show an unread indicator without a specific count. */
  unread?: boolean
  /** Unread count; renders a numeric badge (capped at 99+). */
  count?: number
}

/** Notification bell with an optional unread dot / count badge. */
function HeaderNotification({
  className,
  unread = false,
  count,
  'aria-label': ariaLabel = 'Notifications',
  children,
  ...props
}: HeaderNotificationProps) {
  const hasCount = typeof count === 'number' && count > 0
  const showIndicator = unread || hasCount

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={ariaLabel}
      className={cn('relative', className)}
      {...props}
    >
      <Bell />
      {showIndicator ? (
        hasCount ? (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-4xl bg-destructive px-1 text-[10px] leading-none font-semibold text-destructive-foreground ring-2 ring-card">
            {count > 99 ? '99+' : count}
          </span>
        ) : (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-4xl bg-destructive ring-2 ring-card" />
        )
      ) : null}
      {children}
    </Button>
  )
}

export { HeaderNotification }
