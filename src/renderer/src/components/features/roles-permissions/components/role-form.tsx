import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { LoaderCircle } from 'lucide-react'

import {
  createRoleFormSchema,
  mapCreateRoleFormToStorePayload,
  type CreateRoleFormValues
} from '@shared/role/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { usePermissions, useRoleStore } from '../hooks'
import { PermissionPicker } from './permission-picker'

const FORM_ID = 'create-role-form'

const defaultValues: CreateRoleFormValues = {
  name: '',
  description: '',
  permission_ids: []
}

function CreateRoleForm(): React.ReactNode {
  const navigate = useNavigate()
  const { store, error, isLoading, reset } = useRoleStore()
  const { permissions, isLoading: permissionsLoading } = usePermissions()

  const form = useForm<CreateRoleFormValues>({
    resolver: zodResolver(createRoleFormSchema),
    defaultValues
  })

  const selectedIds = form.watch('permission_ids')

  const togglePermission = (permissionId: string, checked: boolean): void => {
    const current = form.getValues('permission_ids')
    form.setValue(
      'permission_ids',
      checked ? [...current, permissionId] : current.filter((id) => id !== permissionId),
      { shouldValidate: true }
    )
  }

  const handleClear = (): void => {
    form.reset(defaultValues)
    reset()
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    const response = await store(mapCreateRoleFormToStorePayload(values))

    if (response.success) {
      void navigate({ to: '/roles-permissions' })
    }
  })

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        {error ? (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Unable to create role</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form id={FORM_ID} className="flex flex-col gap-6" onSubmit={(e) => void handleSubmit(e)}>
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="role-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="role-name"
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
                  <FieldLabel htmlFor="role-description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    id="role-description"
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
                emptyMessage="No permissions defined yet. You can create the role now and assign permissions later."
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-6">
        <Button type="button" variant="ghost" disabled={isLoading} onClick={handleClear}>
          Clear
        </Button>
        <Button type="submit" form={FORM_ID} disabled={isLoading}>
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin" />
              Creating
            </>
          ) : (
            'Save'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { CreateRoleForm }
