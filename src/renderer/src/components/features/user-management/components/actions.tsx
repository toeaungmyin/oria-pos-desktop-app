import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'

import type { UserDTO } from '@shared/user/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { useUserDelete } from '../hooks'

type UserRowActionsProps = {
  user: UserDTO
  onRemoved: () => void
}

function UserRowActions({ user, onRemoved }: UserRowActionsProps): React.ReactNode {
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const { remove, error, isLoading, removingId, reset } = useUserDelete()

  const displayName = user.name
  const isRemoving = isLoading && removingId === user.id

  const handleOpenChange = (open: boolean): void => {
    setDialogOpen(open)
    if (!open) {
      reset()
    }
  }

  const handleRemove = async (): Promise<void> => {
    const response = await remove({ id: user.id })

    if (response.success) {
      setDialogOpen(false)
      reset()
      onRemoved()
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${user.username}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(user.id))}>
              <Copy />
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/user-management/edit/$id" params={{ id: user.id }}>
                <SquarePen />
                Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={(event) => {
                event.preventDefault()
                setDialogOpen(true)
              }}
            >
              <Trash2 />
              Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this user?</DialogTitle>
            <DialogDescription>
              {displayName}
              {user.email ? ` (${user.email})` : ''} will be permanently deleted. This cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to remove user</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" disabled={isRemoving}>
                Keep
              </Button>
            </DialogClose>
            <Button variant="destructive" disabled={isRemoving} onClick={() => void handleRemove()}>
              {isRemoving ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Removing
                </>
              ) : (
                'Remove'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export { UserRowActions }
