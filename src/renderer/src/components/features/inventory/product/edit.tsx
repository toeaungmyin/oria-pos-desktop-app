import * as React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@renderer/components/features/design/page-header'
import { useCategories } from '../category/hooks/use-categories'
import { useProductShow } from './hooks/use-product-show'
import { useProductUpdate } from './hooks/use-product-update'
import { ProductForm } from './components/form'
import { mapProductFormToUpdatePayload, type ProductFormValues } from '@shared/product/schemas'

type ProductEditProps = {
  productId: string
}

export function ProductEdit({ productId }: ProductEditProps): React.ReactNode {
  const navigate = useNavigate()
  const { categories } = useCategories({ pageSize: 1000 })
  const { product, error: showError, isLoading: isShowing } = useProductShow({ id: productId })
  const { update, error: updateError, isLoading: isUpdating } = useProductUpdate()

  const handleCancel = (): void => {
    void navigate({ to: '/inventory/products' })
  }

  const handleSubmit = async (values: ProductFormValues): Promise<void> => {
    const response = await update(mapProductFormToUpdatePayload(productId, values))
    if (response.success) {
      void navigate({ to: '/inventory/products' })
    }
  }

  const defaultValues = React.useMemo<ProductFormValues | null>(() => {
    if (!product) return null
    return {
      name: product.name,
      description: product.description ?? '',
      status: product.status,
      tax_rate: product.tax_rate,
      unit_of_measure: product.unit_of_measure,
      category_id: product.category_id,
      attribute_keys: (product.attribute_keys ?? []).map((k, i) => ({
        id: k.id,
        name: k.name,
        position: i
      })),
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        selling_price: v.selling_price / 100, // Cents to Dollars
        cost_price: v.cost_price / 100, // Cents to Dollars
        attribute_values: (v.attribute_values ?? []).map((av) => ({
          key_id: av.attribute_key_id,
          value: av.value
        }))
      }))
    }
  }, [product])

  const isLoading = isShowing || !defaultValues

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" onClick={handleCancel}>
        <ArrowLeft />
        Products
      </Button>

      {isLoading ? (
        <>
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="rounded-lg border bg-card p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </div>
        </>
      ) : showError ? (
        <Alert variant="destructive">
          <AlertTitle>Unable to load product</AlertTitle>
          <AlertDescription>{showError}</AlertDescription>
        </Alert>
      ) : defaultValues ? (
        <>
          <PageHeader
            title={`Edit ${product?.name}`}
            description="Modify general configuration, adjust tax levels, and manage SKU variations."
          />

          {updateError && (
            <Alert variant="destructive" className="max-w-4xl">
              <AlertTitle>Unable to save changes</AlertTitle>
              <AlertDescription>{updateError}</AlertDescription>
            </Alert>
          )}

          <div className="max-w-full rounded-lg border border-border bg-card p-6 shadow-fluent-rest">
            <ProductForm
              formId={`edit-product-form-${productId}`}
              defaultValues={defaultValues}
              categories={categories}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              submitLabel={isUpdating ? 'Saving...' : 'Save changes'}
              isLoading={isUpdating}
            />
          </div>
        </>
      ) : null}
    </div>
  )
}
export default ProductEdit
