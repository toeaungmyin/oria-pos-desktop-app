import * as React from 'react'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import type { LocationDTO } from '@shared/location/types'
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

import { useLocationDelete, useLocationUpdate } from '../hooks'
import { LocationForm } from './form'
import { mapLocationFormToUpdatePayload, type LocationFormValues } from '@shared/location/schemas'

type LocationRowActionsProps = {
  location: LocationDTO
  onChanged: () => void
}

export function LocationRowActions({
  location,
  onChanged
}: LocationRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)

  const { remove, isLoading: isDeleting, reset: resetDelete } = useLocationDelete()
  const { update, isLoading: isUpdating, reset: resetUpdate } = useLocationUpdate()

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) resetDelete()
  }

  const handleEditOpenChange = (open: boolean): void => {
    setEditOpen(open)
    if (!open) resetUpdate()
  }

  const handleDelete = async (): Promise<void> => {
    const response = await remove({ id: location.id })
    if (response.success) {
      setDeleteOpen(false)
      resetDelete()
      onChanged()
      toast.success('Location removed successfully.')
    } else {
      toast.error(response.error || 'Failed to remove location.')
    }
  }

  const handleEditSubmit = async (values: LocationFormValues): Promise<void> => {
    const response = await update(mapLocationFormToUpdatePayload(location.id, values))

    if (response.success) {
      setEditOpen(false)
      resetUpdate()
      onChanged()
      toast.success('Location updated successfully.')
    } else {
      toast.error(response.error || 'Failed to update location.')
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${location.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(location.id))}>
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

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={handleEditOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Location</DialogTitle>
            <DialogDescription>Modify location name, address, and type configuration.</DialogDescription>
          </DialogHeader>

          <LocationForm
            formId={`edit-location-form-${location.id}`}
            defaultValues={{
              name: location.name,
              address: location.address ?? '',
              is_warehouse: location.is_warehouse
            }}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditOpen(false)}
            submitLabel={isUpdating ? 'Saving...' : 'Save Changes'}
            isLoading={isUpdating}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this location?</DialogTitle>
            <DialogDescription>
              "{location.name}" will be soft-deleted. This cannot be undone if there is active
              stock inventory associated with it.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost" disabled={isDeleting}>
                Keep
              </Button>
            </DialogClose>
            <Button variant="destructive" disabled={isDeleting} onClick={() => void handleDelete()}>
              {isDeleting ? (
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
