import * as React from 'react'
import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type HeaderUserMenuProps = {
  /** Display name of the signed-in user. */
  name: string
  /** Avatar fallback initials. */
  initials: string
  /** Secondary line shown inline (e.g. role). */
  role?: string
  /** Email shown inside the menu header. */
  email?: string
  /** Optional avatar image source. */
  avatarSrc?: string
  /** Menu body — compose `DropdownMenuItem`s from `@/components/ui/dropdown-menu`. */
  children?: React.ReactNode
  /** Alignment of the menu relative to the trigger. */
  align?: 'start' | 'center' | 'end'
  className?: string
}

/** Avatar trigger that opens a user account dropdown. */
function HeaderUserMenu({
  name,
  initials,
  role,
  email,
  avatarSrc,
  children,
  align = 'end',
  className
}: HeaderUserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="header-user-menu-trigger"
          className={cn(
            'flex items-center gap-2 rounded-md p-1 outline-none transition-colors duration-150 ease-fluent',
            'hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/40',
            className
          )}
        >
          <Avatar className="size-8">
            {avatarSrc ? <AvatarImage src={avatarSrc} alt={name} /> : null}
            <AvatarFallback className="bg-primary/15 text-primary">{initials}</AvatarFallback>
          </Avatar>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block truncate text-sm leading-tight font-medium text-foreground">
              {name}
            </span>
            {role ? (
              <span className="block truncate text-caption leading-tight text-muted-foreground">
                {role}
              </span>
            ) : null}
          </span>
          <ChevronDown className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-sm font-medium text-foreground">{name}</span>
          {email ? <span className="block text-caption text-muted-foreground">{email}</span> : null}
        </DropdownMenuLabel>
        {children ? (
          <>
            <DropdownMenuSeparator />
            {children}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { HeaderUserMenu }
