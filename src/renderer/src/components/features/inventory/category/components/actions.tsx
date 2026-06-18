import * as React from 'react'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'

import type { CategoryDTO } from '@shared/category/types'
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

import { useCategoryDelete, useCategoryUpdate } from '../hooks'
import { CategoryForm } from './form'
import { mapCategoryFormToUpdatePayload, type CategoryFormValues } from '@shared/category/schemas'

type CategoryRowActionsProps = {
  category: CategoryDTO
  categories: CategoryDTO[]
  onChanged: () => void
}

export function CategoryRowActions({
  category,
  categories,
  onChanged
}: CategoryRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)

  const {
    remove,
    error: deleteError,
    isLoading: isDeleting,
    reset: resetDelete
  } = useCategoryDelete()
  const {
    update,
    error: editError,
    isLoading: isUpdating,
    reset: resetUpdate
  } = useCategoryUpdate()

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) resetDelete()
  }

  const handleEditOpenChange = (open: boolean): void => {
    setEditOpen(open)
    if (!open) resetUpdate()
  }

  const handleDelete = async (): Promise<void> => {
    const response = await remove({ id: category.id })
    if (response.success) {
      setDeleteOpen(false)
      resetDelete()
      onChanged()
    }
  }

  const handleEditSubmit = async (values: CategoryFormValues): Promise<void> => {
    const response = await update(mapCategoryFormToUpdatePayload(category.id, values))

    if (response.success) {
      setEditOpen(false)
      resetUpdate()
      onChanged()
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${category.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(category.id))}>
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
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Modify category name and hierarchy.</DialogDescription>
          </DialogHeader>

          {editError ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to update category</AlertTitle>
              <AlertDescription>{editError}</AlertDescription>
            </Alert>
          ) : null}

          <CategoryForm
            formId={`edit-category-form-${category.id}`}
            defaultValues={{
              name: category.name,
              parent_id: category.parent_id ?? 'none'
            }}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditOpen(false)}
            submitLabel={isUpdating ? 'Saving...' : 'Save Changes'}
            isLoading={isUpdating}
            categories={categories}
            excludeCategoryId={category.id}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this category?</DialogTitle>
            <DialogDescription>
              "{category.name}" will be soft-deleted. This cannot be undone if it has active
              subcategories or products.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to remove category</AlertTitle>
              <AlertDescription>{deleteError}</AlertDescription>
            </Alert>
          ) : null}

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
