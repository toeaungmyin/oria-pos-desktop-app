import * as React from 'react'
import { Search } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'

type HeaderSearchProps = React.ComponentProps<typeof Input> & {
  /** Class applied to the positioning wrapper (use to control width). */
  containerClassName?: string
}

/** Search / barcode-scan field with a leading icon for the header bar. */
function HeaderSearch({ className, containerClassName, ...props }: HeaderSearchProps) {
  return (
    <div data-slot="header-search" className={cn('relative w-full max-w-sm', containerClassName)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className={cn('pl-9', className)} placeholder="Search or scan" {...props} />
    </div>
  )
}

export { HeaderSearch }
