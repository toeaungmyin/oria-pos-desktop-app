import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { Copy, LoaderCircle, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react'

import type { ProductDTO } from '@shared/product/types'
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

import { useProductDelete } from '../hooks/use-product-delete'

type ProductRowActionsProps = {
  product: ProductDTO
  onChanged: () => void
}

export function ProductRowActions({ product, onChanged }: ProductRowActionsProps): React.ReactNode {
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const {
    remove,
    error: deleteError,
    isLoading: isDeleting,
    reset: resetDelete
  } = useProductDelete()

  const handleDeleteOpenChange = (open: boolean): void => {
    setDeleteOpen(open)
    if (!open) resetDelete()
  }

  const handleDelete = async (): Promise<void> => {
    const response = await remove(product.id)
    if (response.success) {
      setDeleteOpen(false)
      resetDelete()
      onChanged()
    }
  }

  return (
    <>
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${product.name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(product.id))}>
              <Copy />
              Copy ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/inventory/products/edit/$id" params={{ id: product.id }}>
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

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={handleDeleteOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this product?</DialogTitle>
            <DialogDescription>
              "{product.name}" and all its variants will be soft-deleted. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to remove product</AlertTitle>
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
export default ProductRowActions
