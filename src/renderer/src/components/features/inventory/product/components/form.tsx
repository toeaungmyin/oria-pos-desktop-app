import * as React from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, Edit, AlertCircle, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import type { CategoryDTO } from '@shared/category/types'
import { productFormSchema, type ProductFormValues } from '@shared/product/schemas'
import { VariantFormDialog } from './variant-form-dialog'

type ProductFormProps = {
  formId: string
  defaultValues: ProductFormValues
  onSubmit: (values: ProductFormValues) => Promise<void>
  onCancel: () => void
  submitLabel: string
  isLoading: boolean
  categories: CategoryDTO[]
}

export function ProductForm({
  formId,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel,
  isLoading,
  categories
}: ProductFormProps): React.ReactNode {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues
  })

  const { fields: variantFields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'variants'
  })

  const { fields: keyFields, append: appendKey, remove: removeKey } = useFieldArray({
    control: form.control,
    name: 'attribute_keys'
  })

  // ─── Add attribute key dialog ────────────────────────────────────────────────
  const [addKeyDialogOpen, setAddKeyDialogOpen] = React.useState(false)
  const [newKeyName, setNewKeyName] = React.useState('')
  const [newKeyError, setNewKeyError] = React.useState('')

  const handleOpenAddKeyDialog = (): void => {
    setNewKeyName('')
    setNewKeyError('')
    setAddKeyDialogOpen(true)
  }

  const handleAddKey = (): void => {
    const name = newKeyName.trim()
    if (!name) {
      setNewKeyError('Attribute name is required.')
      return
    }
    // Prevent duplicate key names (case-insensitive)
    const existing = keyFields.some((k) => k.name.toLowerCase() === name.toLowerCase())
    if (existing) {
      setNewKeyError(`"${name}" already exists.`)
      return
    }
    appendKey({ name, position: keyFields.length })
    // Add an empty slot for this key in every existing variant
    const currentVariants = form.getValues('variants')
    currentVariants.forEach((v, i) => {
      update(i, {
        ...v,
        attribute_values: [
          ...v.attribute_values,
          { key_id: name, value: '' }
        ]
      })
    })
    setAddKeyDialogOpen(false)
  }

  const handleRemoveKey = (keyIndex: number): void => {
    // Remove the attribute value at that position from each variant
    const currentVariants = form.getValues('variants')
    currentVariants.forEach((v, vi) => {
      const updated = v.attribute_values.filter((_, ai) => ai !== keyIndex)
      update(vi, { ...v, attribute_values: updated })
    })
    removeKey(keyIndex)
  }

  // ─── Remove attribute key confirmation ──────────────────────────────────────
  const [pendingRemoveKeyIndex, setPendingRemoveKeyIndex] = React.useState<number | null>(null)

  const handleRemoveKeyRequest = (index: number): void => {
    setPendingRemoveKeyIndex(index)
  }

  const handleConfirmRemoveKey = (): void => {
    if (pendingRemoveKeyIndex !== null) {
      handleRemoveKey(pendingRemoveKeyIndex)
      setPendingRemoveKeyIndex(null)
    }
  }

  // ─── Variant Dialog state ────────────────────────────────────────────────────
  const [variantDialogOpen, setVariantDialogOpen] = React.useState(false)
  const [selectedVariantIndex, setSelectedVariantIndex] = React.useState<number | null>(null)
  const [editingVariant, setEditingVariant] = React.useState<
    Partial<ProductFormValues['variants'][number]> | undefined
  >(undefined)

  const handleAddVariantTrigger = (): void => {
    setSelectedVariantIndex(null)
    // Build an empty attribute_values array seeded with current keys
    const keys = form.getValues('attribute_keys')
    setEditingVariant({
      sku: '',
      selling_price: 0,
      cost_price: 0,
      attribute_values: keys.map((k) => ({ key_id: k.id ?? k.name, value: '' }))
    })
    setVariantDialogOpen(true)
  }

  const handleEditVariantTrigger = (index: number): void => {
    setSelectedVariantIndex(index)
    setEditingVariant(variantFields[index])
    setVariantDialogOpen(true)
  }

  const handleVariantSubmit = (variantValues: ProductFormValues['variants'][number]): void => {
    if (selectedVariantIndex !== null) {
      update(selectedVariantIndex, variantValues)
    } else {
      append(variantValues)
    }
  }

  const activeCategories = React.useMemo(() => {
    return categories.filter((cat) => !cat.deleted_at)
  }, [categories])

  // Helper: get the value a variant has for a key at position keyIndex
  const getAttributeValue = (
    variantIndex: number,
    keyIndex: number
  ): string => {
    const values = variantFields[variantIndex]?.attribute_values ?? []
    return values[keyIndex]?.value ?? '—'
  }

  return (
    <>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <div className="space-y-6">
          {/* General information */}
          <div className="space-y-4">
            <h3 className="text-subtitle font-medium text-foreground">General information</h3>
            <FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field className="md:col-span-2" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-name">Product name</FieldLabel>
                    <Input
                      {...field}
                      id="product-name"
                      placeholder="e.g. Classic Crewneck T-Shirt"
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
                  <Field className="md:col-span-2" data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-desc">Description</FieldLabel>
                    <Textarea
                      {...field}
                      id="product-desc"
                      placeholder="Provide details about materials, fitting guidelines, or general properties..."
                      className="resize-none h-20"
                      aria-invalid={fieldState.invalid}
                      disabled={isLoading}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <Controller
                name="unit_of_measure"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-uom">Unit of measure</FieldLabel>
                    <Input
                      {...field}
                      id="product-uom"
                      placeholder="pcs, kg, box"
                      aria-invalid={fieldState.invalid}
                      disabled={isLoading}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <Controller
                name="tax_rate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-tax">Tax rate (%)</FieldLabel>
                    <Input
                      id="product-tax"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={field.value}
                      aria-invalid={fieldState.invalid}
                      disabled={isLoading}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <Controller
                name="category_id"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-category">Category</FieldLabel>
                    <Select disabled={isLoading} value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="product-category" className="w-full">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeCategories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />

              <Controller
                name="status"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-status">Catalog status</FieldLabel>
                    <Select disabled={isLoading} value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="product-status" className="w-full">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                        <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                        <SelectItem value="DRAFT">DRAFT</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          <hr className="border-border" />

          {/* Attribute Keys */}
          <div className="space-y-3">
            <div>
              <h3 className="text-subtitle font-medium text-foreground">Variant attributes</h3>
              <p className="text-caption text-muted-foreground">
                Define attribute columns for your variants (e.g. Size, Color).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {keyFields.map((key, index) => (
                <Badge
                  key={key.id}
                  variant="secondary"
                  className="flex items-center gap-1.5 px-3 py-4 text-sm font-medium"
                >
                  {/* <Tag className="size-3 text-muted-foreground" /> */}
                  {key.name}
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyRequest(index)}
                    className="ml-1 rounded-full hover:text-destructive transition-colors cursor-pointer"
                    aria-label={`Remove ${key.name}`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}

              <Button type="button" variant="default" size="sm" onClick={handleOpenAddKeyDialog}>
                <Plus />
                Add attribute
              </Button>
            </div>
          </div>

          <hr className="border-border" />

          {/* Variants */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-subtitle font-medium text-foreground">Variants</h3>
                <p className="text-caption text-muted-foreground">
                  Define sellable SKUs. At least one variant is required.
                </p>
              </div>
              <Button type="button" variant="default" size="sm" onClick={handleAddVariantTrigger}>
                <Plus />
                Add variant
              </Button>
            </div>

            {form.formState.errors.variants?.message && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Validation error</AlertTitle>
                <AlertDescription>{form.formState.errors.variants.message}</AlertDescription>
              </Alert>
            )}

            <div className="overflow-hidden rounded-lg border border-border bg-card shadow-fluent-rest">
              {variantFields.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center h-[120px]">
                  <span className="text-body font-medium text-muted-foreground">
                    No variants added yet
                  </span>
                  <span className="text-caption text-muted-foreground">
                    Add at least one sellable SKU using the button above.
                  </span>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-6">SKU</TableHead>
                      {keyFields.map((key) => (
                        <TableHead key={key.id}>{key.name}</TableHead>
                      ))}
                      <TableHead className="text-right">Selling price</TableHead>
                      <TableHead className="text-right">Cost price</TableHead>
                      <TableHead className="pr-6 text-right w-24">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variantFields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell className="pl-6 text-caption tabular-nums text-foreground font-medium">
                          {field.sku}
                        </TableCell>
                        {keyFields.map((_, ki) => (
                          <TableCell key={ki} className="text-muted-foreground text-sm">
                            {getAttributeValue(index, ki) || '—'}
                          </TableCell>
                        ))}
                        <TableCell className="text-right tabular-nums font-normal text-foreground">
                          ${field.selling_price.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          ${field.cost_price.toFixed(2)}
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => handleEditVariantTrigger(index)}
                            >
                              <Edit />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => remove(index)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {submitLabel}
          </Button>
        </div>
      </form>

      <VariantFormDialog
        open={variantDialogOpen}
        onOpenChange={setVariantDialogOpen}
        onSubmit={handleVariantSubmit}
        defaultValues={editingVariant}
        attributeKeys={keyFields.map((k) => ({ id: k.id ?? k.name, name: k.name }))}
        isEditing={selectedVariantIndex !== null}
      />

      {/* Add Attribute Key Dialog */}
      <Dialog open={addKeyDialogOpen} onOpenChange={setAddKeyDialogOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>Add attribute</DialogTitle>
            <DialogDescription>
              Define a new variant dimension for this product (e.g. Size, Color, Material).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1 py-2">
            <label htmlFor="new-attr-key" className="block text-sm font-medium mb-2">
              Attribute name
            </label>
            <Input
              id="new-attr-key"
              placeholder="e.g. Size"
              value={newKeyName}
              onChange={(e) => {
                setNewKeyName(e.target.value)
                if (newKeyError) setNewKeyError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddKey()
                }
              }}
              autoFocus
              aria-invalid={!!newKeyError}
            />
            {newKeyError && <p className="text-xs text-destructive mt-1">{newKeyError}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setAddKeyDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleAddKey}>
              Add attribute
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove attribute key confirmation */}
      <AlertDialog
        open={pendingRemoveKeyIndex !== null}
        onOpenChange={(open) => { if (!open) setPendingRemoveKeyIndex(null) }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove attribute?</AlertDialogTitle>
            <AlertDialogDescription>
              Removing{' '}
              <strong>
                {pendingRemoveKeyIndex !== null ? keyFields[pendingRemoveKeyIndex]?.name : ''}
              </strong>{' '}
              will also delete all values entered for this attribute across every variant. This
              cannot be undone until you save the product again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmRemoveKey}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove attribute
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
export default ProductForm
