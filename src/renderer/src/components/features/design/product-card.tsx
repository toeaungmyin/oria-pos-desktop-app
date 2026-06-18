import * as React from 'react'
import { ImageIcon, PlusIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useFormatCurrency } from '@/lib/currency'

type ProductCardProps = Omit<React.ComponentProps<typeof Card>, 'onSelect'> & {
  name: string
  price: number
  category?: string
  stock?: number
  lowStockThreshold?: number
  imageUrl?: string
  currency?: string
  onAdd?: () => void
}

function ProductCard({
  className,
  name,
  price,
  category,
  stock,
  lowStockThreshold = 5,
  imageUrl,
  currency = '$',
  onAdd,
  ...props
}: ProductCardProps) {
  const isOutOfStock = typeof stock === 'number' && stock <= 0
  const isLowStock = typeof stock === 'number' && stock > 0 && stock <= lowStockThreshold
  const format = useFormatCurrency()

  return (
    <Card
      data-slot="product-card"
      className={cn(
        'group gap-0 overflow-hidden py-0 transition-shadow duration-150 ease-fluent hover:shadow-fluent-card',
        className
      )}
      {...props}
    >
      <div className="relative flex aspect-square items-center justify-center bg-muted">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="size-full object-cover" />
        ) : (
          <ImageIcon className="size-8 text-muted-foreground/50" />
        )}
        {isOutOfStock ? (
          <Badge variant="destructive" className="absolute top-2 left-2">
            Out of stock
          </Badge>
        ) : isLowStock ? (
          <Badge
            variant="outline"
            className="absolute top-2 left-2 border-warning/40 bg-warning/10 text-warning"
          >
            Low stock
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 p-3">
        <div className="space-y-0.5">
          {category ? <p className="text-caption text-muted-foreground">{category}</p> : null}
          <p className="line-clamp-2 text-sm font-medium text-foreground">{name}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-body-strong text-foreground">
            {format(price)}
          </span>
          <Button
            size="icon-sm"
            onClick={onAdd}
            disabled={isOutOfStock}
            aria-label={`Add ${name} to order`}
          >
            <PlusIcon />
          </Button>
        </div>
      </div>
    </Card>
  )
}

export { ProductCard }
export default ProductCard
