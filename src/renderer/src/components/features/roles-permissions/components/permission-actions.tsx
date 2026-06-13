import * as React from 'react'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'

import type { PermissionDTO } from '@shared/permission/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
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

import { usePermissionDelete } from '../hooks'
import { PermissionEditDialog } from './permission-edit-dialog'

type PermissionRowActionsProps = {
  permission: PermissionDTO
  onChanged: () => void
}

function PermissionRowActions({
  permission,
  onChanged
}: PermissionRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const { remove, error, isLoading, removingId, reset } = usePermissionDelete()

  const isRemoving = isLoading && removingId === permission.id

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) {
      reset()
    }
  }

  const handleRemove = async (): Promise<void> => {
    const response = await remove({ id: permission.id })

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
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Actions for ${permission.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(permission.id)}>
              <Copy />
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault()
                setEditOpen(true)
              }}
            >
              <SquarePen />
              Edit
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

      <PermissionEditDialog
        permission={permission}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={onChanged}
      />

      <Dialog open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this permission?</DialogTitle>
            <DialogDescription className="space-y-2">
              <Badge variant="secondary" className="font-mono text-caption">
                {permission.name}
              </Badge>{' '}
              will be permanently deleted. Roles using this permission will lose the capability.
            </DialogDescription>
          </DialogHeader>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to remove permission</AlertTitle>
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

export { PermissionRowActions }
