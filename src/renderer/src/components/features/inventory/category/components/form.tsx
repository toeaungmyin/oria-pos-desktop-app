import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import {
  categoryFormSchema,
  type CategoryFormValues
} from '@shared/category/schemas'
import type { CategoryDTO } from '@shared/category/types'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

type CategoryFormProps = {
  formId: string
  defaultValues: CategoryFormValues
  onSubmit: (values: CategoryFormValues) => Promise<void>
  onCancel: () => void
  submitLabel: string
  isLoading: boolean
  categories: CategoryDTO[]
  excludeCategoryId?: string
}

export function CategoryForm({
  formId,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel,
  isLoading,
  categories,
  excludeCategoryId
}: CategoryFormProps): React.ReactNode {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues
  })

  // Exclude current category to prevent self-parenting
  const parentCandidates = React.useMemo(() => {
    return categories.filter(
      (cat) => cat.id !== excludeCategoryId && !cat.deleted_at
    )
  }, [categories, excludeCategoryId])

  return (
    <form
      id={formId}
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
      noValidate
    >
      <FieldGroup className="grid grid-cols-1 gap-4">
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-name">Category Name</FieldLabel>
              <Input
                {...field}
                id="category-name"
                placeholder="e.g. Beverages"
                aria-invalid={fieldState.invalid}
                disabled={isLoading}
                autoFocus
              />
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />

        <Controller
          name="parent_id"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="parent-category">Parent Category (optional)</FieldLabel>
              <Select
                disabled={isLoading}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger id="parent-category" className="w-full">
                  <SelectValue placeholder="None (Top Level)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Top Level)</SelectItem>
                  {parentCandidates.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-end gap-2 border-t pt-4 mt-6">
        <Button type="button" variant="ghost" disabled={isLoading} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
