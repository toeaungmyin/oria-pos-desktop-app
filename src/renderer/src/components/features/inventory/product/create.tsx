import * as React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import { useCategories } from '../category/hooks/use-categories'
import { useProductStore } from './hooks/use-product-store'
import { ProductForm } from './components/form'
import { mapProductFormToStorePayload, type ProductFormValues } from '@shared/product/schemas'

export function ProductCreate(): React.ReactNode {
  const navigate = useNavigate()
  const { categories } = useCategories({ pageSize: 1000 })
  const { store, error: storeError, isLoading: isStoring } = useProductStore()

  const handleCancel = (): void => {
    void navigate({ to: '/inventory/products' })
  }

  const handleSubmit = async (values: ProductFormValues): Promise<void> => {
    const response = await store(mapProductFormToStorePayload(values))
    if (response.success) {
      void navigate({ to: '/inventory/products' })
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" onClick={handleCancel}>
        <ArrowLeft />
        Products
      </Button>

      <PageHeader
        title="Create product"
        description="Add a new catalog product template and configure its sellable stock attributes."
      />

      {storeError && (
        <Alert variant="destructive" className="max-w-4xl">
          <AlertTitle>Unable to create product</AlertTitle>
          <AlertDescription>{storeError}</AlertDescription>
        </Alert>
      )}

      <div className="max-w-full rounded-lg border border-border bg-card p-6 shadow-fluent-rest">
        <ProductForm
          formId="create-product-form"
          defaultValues={{
            name: '',
            description: '',
            status: 'ACTIVE',
            tax_rate: 0,
            unit_of_measure: 'pcs',
            category_id: '',
            attribute_keys: [],
            variants: []
          }}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel={isStoring ? 'Creating...' : 'Create product'}
          isLoading={isStoring}
        />
      </div>
    </div>
  )
}
export default ProductCreate
