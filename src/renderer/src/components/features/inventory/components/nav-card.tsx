import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { InventoryModule } from '../modules'

type InventoryNavCardProps = {
  module: InventoryModule
}

function InventoryNavCard({ module }: InventoryNavCardProps): React.ReactNode {
  const { title, icon: Icon, enabled, badge, to } = module

  const card = (
    <Card
      data-slot="inventory-nav-card"
      className={cn(
        'group gap-0 py-0 transition-all duration-150 ease-fluent h-full',
        enabled && 'hover:border-primary/30 hover:shadow-fluent-card active:scale-[0.99]',
        !enabled && 'opacity-75'
      )}
    >
      <CardContent className="flex min-h-[7.5rem] items-center gap-4 p-5 sm:min-h-0 sm:p-6 flex-1">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-md sm:size-10',
            enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-body-strong text-foreground">{title}</p>
            {badge ? (
              <Badge variant="outline" className="text-caption">
                {badge}
              </Badge>
            ) : null}
          </div>
        </div>

        {enabled ? (
          <ChevronRight
            className="size-5 shrink-0 text-muted-foreground transition-transform duration-150 ease-fluent group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden
          />
        ) : null}
      </CardContent>
    </Card>
  )

  if (enabled && to) {
    return (
      <Link
        to={to}
        className="block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`Open ${title}`}
      >
        {card}
      </Link>
    )
  }

  return (
    <div aria-disabled className="block h-full cursor-default select-none">
      {card}
    </div>
  )
}

export { InventoryNavCard }
