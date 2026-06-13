import * as React from 'react'
import { Switch as SwitchPrimitive } from 'radix-ui'

import { cn } from '@/lib/utils'

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-5 w-10 shrink-0 items-center rounded-4xl border border-input bg-muted shadow-inner transition-colors duration-150 ease-fluent outline-none',
        'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block size-3.5 rounded-4xl bg-foreground shadow-sm transition-transform duration-150 ease-fluent',
          'translate-x-0.5 data-[state=checked]:translate-x-[1.375rem] data-[state=checked]:bg-primary-foreground'
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
