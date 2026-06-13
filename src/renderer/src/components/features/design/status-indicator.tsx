import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const statusDotVariants = cva('size-2 shrink-0 rounded-4xl', {
  variants: {
    status: {
      online: 'bg-success',
      success: 'bg-success',
      warning: 'bg-warning',
      error: 'bg-destructive',
      info: 'bg-info',
      neutral: 'bg-muted-foreground'
    }
  },
  defaultVariants: {
    status: 'neutral'
  }
})

type StatusIndicatorProps = React.ComponentProps<'span'> &
  VariantProps<typeof statusDotVariants> & {
    label?: React.ReactNode
    pulse?: boolean
  }

function StatusIndicator({
  className,
  status,
  label,
  pulse = false,
  ...props
}: StatusIndicatorProps) {
  return (
    <span
      data-slot="status-indicator"
      className={cn('inline-flex items-center gap-2 text-sm', className)}
      {...props}
    >
      <span className="relative flex">
        {pulse && (
          <span
            className={cn(
              statusDotVariants({ status }),
              'absolute inline-flex animate-ping opacity-60'
            )}
          />
        )}
        <span className={cn(statusDotVariants({ status }))} />
      </span>
      {label ? <span className="text-foreground">{label}</span> : null}
    </span>
  )
}

export { StatusIndicator, statusDotVariants }
