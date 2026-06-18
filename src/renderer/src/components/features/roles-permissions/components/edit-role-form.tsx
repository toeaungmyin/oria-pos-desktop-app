import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { LoaderCircle } from 'lucide-react'

import { createRoleFormSchema, type CreateRoleFormValues } from '@shared/role/schemas'
import type { RoleDTO } from '@shared/role/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { usePermissions, useRoleUpdate } from '../hooks'
import { PermissionPicker } from './permission-picker'

type EditRoleFormValues = CreateRoleFormValues

type EditRoleFormProps = {
  role: RoleDTO
}

function toFormValues(role: RoleDTO): EditRoleFormValues {
  return {
    name: role.name,
    description: role.description ?? '',
    permission_ids: role.permission_ids
  }
}

function EditRoleForm({ role }: EditRoleFormProps): React.ReactNode {
  const navigate = useNavigate()
  const { update, error, isLoading, reset } = useRoleUpdate()
  const { permissions, isLoading: permissionsLoading } = usePermissions()

  const form = useForm<EditRoleFormValues>({
    resolver: zodResolver(createRoleFormSchema),
    defaultValues: toFormValues(role)
  })

  React.useEffect(() => {
    form.reset(toFormValues(role))
    reset()
  }, [role, form, reset])

  const selectedIds = form.watch('permission_ids')

  const togglePermission = (permissionId: string, checked: boolean): void => {
    const current = form.getValues('permission_ids')
    form.setValue(
      'permission_ids',
      checked ? [...current, permissionId] : current.filter((id) => id !== permissionId),
      { shouldValidate: true }
    )
  }

  const handleReset = (): void => {
    form.reset(toFormValues(role))
    reset()
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    const response = await update({
      id: role.id,
      name: values.name.trim(),
      description: values.description.trim() ? values.description.trim() : null,
      permission_ids: values.permission_ids
    })

    if (response.success) {
      void navigate({ to: '/roles-permissions' })
    }
  })

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        {error ? (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Unable to update role</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form
          id="edit-role-form"
          className="flex flex-col gap-6"
          onSubmit={(e) => void handleSubmit(e)}
        >
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-role-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="edit-role-name"
                    placeholder="e.g. cashier"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
                  <FieldLabel htmlFor="edit-role-description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    id="edit-role-description"
                    placeholder="Optional description"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    rows={2}
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Field className="sm:col-span-2">
              <FieldLabel>Permissions</FieldLabel>
              <PermissionPicker
                permissions={permissions}
                selectedIds={selectedIds}
                onToggle={togglePermission}
                disabled={isLoading}
                isLoading={permissionsLoading}
                emptyMessage="No permissions defined yet. Create permissions first to assign them to this role."
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-6">
        <Button type="button" variant="ghost" disabled={isLoading} onClick={handleReset}>
          Reset
        </Button>
        <Button type="submit" form="edit-role-form" disabled={isLoading}>
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin" />
              Saving
            </>
          ) : (
            'Save'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { EditRoleForm }
