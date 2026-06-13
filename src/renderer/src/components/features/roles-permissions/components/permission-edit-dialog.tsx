import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { LoaderCircle } from 'lucide-react'
import { z } from 'zod'

import { permissionNameFieldSchema } from '@shared/permission/schemas'
import type { PermissionDTO } from '@shared/permission/types'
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
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { usePermissionUpdate } from '../hooks'

const editPermissionFormSchema = z.object({
  name: permissionNameFieldSchema,
  description: z.string().trim()
})

type EditPermissionFormValues = z.infer<typeof editPermissionFormSchema>

type PermissionEditDialogProps = {
  permission: PermissionDTO
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

function PermissionEditDialog({
  permission,
  open,
  onOpenChange,
  onSaved
}: PermissionEditDialogProps): React.ReactNode {
  const { update, error, isLoading, reset } = usePermissionUpdate()

  const form = useForm<EditPermissionFormValues>({
    resolver: zodResolver(editPermissionFormSchema),
    defaultValues: {
      name: permission.name,
      description: permission.description ?? ''
    }
  })

  React.useEffect(() => {
    if (open) {
      form.reset({
        name: permission.name,
        description: permission.description ?? ''
      })
      reset()
    }
  }, [open, permission, form, reset])

  const handleOpenChange = (nextOpen: boolean): void => {
    onOpenChange(nextOpen)
    if (!nextOpen) {
      reset()
    }
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    const response = await update({
      id: permission.id,
      name: values.name.trim(),
      description: values.description.trim() ? values.description.trim() : null
    })

    if (response.success) {
      onOpenChange(false)
      reset()
      onSaved()
    }
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit permission</DialogTitle>
          <DialogDescription>Update the permission identifier and description.</DialogDescription>
        </DialogHeader>

        <form
          id="edit-permission-form"
          className="flex flex-col gap-4"
          onSubmit={(e) => void handleSubmit(e)}
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-permission-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="edit-permission-name"
                    placeholder="e.g. user.create"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    className="font-mono"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-permission-description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    id="edit-permission-description"
                    placeholder="Optional description"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    rows={2}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Unable to update permission</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" disabled={isLoading}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="edit-permission-form" disabled={isLoading}>
            {isLoading ? (
              <>
                <LoaderCircle className="animate-spin" />
                Saving
              </>
            ) : (
              'Save'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { PermissionEditDialog }
