import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'

import type { RoleDTO } from '@shared/role/types'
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

import { useRoleDelete } from '../hooks'

type RoleRowActionsProps = {
  role: RoleDTO
  onChanged: () => void
}

function RoleRowActions({ role, onChanged }: RoleRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const { remove, error, isLoading, removingId, reset } = useRoleDelete()

  const isRemoving = isLoading && removingId === role.id

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) {
      reset()
    }
  }

  const handleRemove = async (): Promise<void> => {
    const response = await remove({ id: role.id })

    if (response.success) {
      setDeleteOpen(false)
      reset()
      onChanged()
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${role.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(role.id)}>
              <Copy />
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/roles-permissions/edit/$id" params={{ id: role.id }}>
                <SquarePen />
                Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={(event) => {
                event.preventDefault()
                setDeleteOpen(true)
              }}
            >
              <Trash2 />
              Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this role?</DialogTitle>
            <DialogDescription>
              <span className="text-body-strong text-foreground">{role.name}</span> will be permanently
              deleted. Users assigned this role may lose access.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to remove role</AlertTitle>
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

export { RoleRowActions }
