import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { LoaderCircle } from 'lucide-react'

import {
  createPermissionFormSchema,
  mapCreatePermissionFormToStorePayload,
  type CreatePermissionFormValues
} from '@shared/permission/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { usePermissionStore } from '../hooks'

const FORM_ID = 'create-permission-form'

const defaultValues: CreatePermissionFormValues = {
  name: '',
  description: ''
}

function CreatePermissionForm(): React.ReactNode {
  const navigate = useNavigate()
  const { store, error, isLoading, reset } = usePermissionStore()

  const form = useForm<CreatePermissionFormValues>({
    resolver: zodResolver(createPermissionFormSchema),
    defaultValues
  })

  const handleClear = (): void => {
    form.reset(defaultValues)
    reset()
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    const response = await store(mapCreatePermissionFormToStorePayload(values))

    if (response.success) {
      void navigate({ to: '/roles-permissions' })
    }
  })

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        {error ? (
          <Alert variant="destructive" className="mb-6">
            <AlertTitle>Unable to create permission</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <form
          id={FORM_ID}
          className="flex flex-col gap-6"
          onSubmit={(e) => void handleSubmit(e)}
        >
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="permission-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="permission-name"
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
                <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
                  <FieldLabel htmlFor="permission-description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    id="permission-description"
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

export { CreatePermissionForm }
