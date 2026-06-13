import * as React from 'react'
import { type LucideIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

type StatCardProps = React.ComponentProps<typeof Card> & {
  label: string
  value: React.ReactNode
  icon?: LucideIcon
  trend?: {
    value: string
    direction: 'up' | 'down'
  }
  hint?: string
}

function StatCard({ className, label, value, icon: Icon, trend, hint, ...props }: StatCardProps) {
  const TrendIcon = trend?.direction === 'down' ? TrendingDownIcon : TrendingUpIcon

  return (
    <Card data-slot="stat-card" className={cn('gap-0 py-0', className)} {...props}>
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="space-y-1.5">
          <p className="text-caption text-muted-foreground">{label}</p>
          <p className="text-subtitle text-foreground">{value}</p>
          {trend ? (
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1 text-caption font-semibold',
                  trend.direction === 'up' ? 'text-success' : 'text-destructive'
                )}
              >
                <TrendIcon className="size-3.5" />
                {trend.value}
              </span>
              {hint ? <span className="text-caption text-muted-foreground">{hint}</span> : null}
            </div>
          ) : hint ? (
            <p className="text-caption text-muted-foreground">{hint}</p>
          ) : null}
        </div>
        {Icon ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
        ) : null}
      </CardContent>
    </Card>
  )
}

export { StatCard }
