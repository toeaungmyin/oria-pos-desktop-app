import * as React from 'react'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import type { SupplierDTO } from '@shared/supplier/types'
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

import { useSupplierDelete, useSupplierUpdate } from '../hooks'
import { SupplierForm } from './form'
import { mapSupplierFormToUpdatePayload, type SupplierFormValues } from '@shared/supplier/schemas'

type SupplierRowActionsProps = {
  supplier: SupplierDTO
  onChanged: () => void
}

export function SupplierRowActions({
  supplier,
  onChanged
}: SupplierRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)

  const { remove, isLoading: isDeleting, reset: resetDelete } = useSupplierDelete()
  const { update, isLoading: isUpdating, reset: resetUpdate } = useSupplierUpdate()

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) resetDelete()
  }

  const handleEditOpenChange = (open: boolean): void => {
    setEditOpen(open)
    if (!open) resetUpdate()
  }

  const handleDelete = async (): Promise<void> => {
    const response = await remove({ id: supplier.id })
    if (response.success) {
      setDeleteOpen(false)
      resetDelete()
      onChanged()
      toast.success('Supplier removed successfully.')
    } else {
      toast.error(response.error || 'Failed to remove supplier.')
    }
  }

  const handleEditSubmit = async (values: SupplierFormValues): Promise<void> => {
    const response = await update(mapSupplierFormToUpdatePayload(supplier.id, values))

    if (response.success) {
      setEditOpen(false)
      resetUpdate()
      onChanged()
      toast.success('Supplier updated successfully.')
    } else {
      toast.error(response.error || 'Failed to update supplier.')
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${supplier.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(supplier.id))}>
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
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Supplier</DialogTitle>
            <DialogDescription>Modify supplier details, contact information, and terms.</DialogDescription>
          </DialogHeader>

          <SupplierForm
            formId={`edit-supplier-form-${supplier.id}`}
            defaultValues={{
              name: supplier.name,
              contact_name: supplier.contact_name ?? '',
              email: supplier.email ?? '',
              phone: supplier.phone ?? '',
              address: supplier.address ?? '',
              payment_terms: supplier.payment_terms ?? '',
              lead_time_days: supplier.lead_time_days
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
            <DialogTitle>Remove this supplier?</DialogTitle>
            <DialogDescription>
              "{supplier.name}" will be soft-deleted. This action is blocked if there are active
              Purchase Orders referencing this supplier.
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
