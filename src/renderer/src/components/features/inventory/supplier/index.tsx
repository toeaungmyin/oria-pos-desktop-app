import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Truck } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

import type { SortingState } from '@tanstack/react-table'

import { useDebounce } from '@renderer/hooks/use-debounce'
import { SuppliersTable } from './components'
import { SupplierForm } from './components/form'
import { useSupplierStore, useSuppliers } from './hooks'
import { mapSupplierFormToStorePayload, type SupplierFormValues } from '@shared/supplier/schemas'

function SupplierWorkspace(): React.ReactNode {
  const [addOpen, setAddOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  const { suppliers, total, isLoading, error, refresh } = useSuppliers({
    search: debouncedSearch,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  const { store, isLoading: isStoring, reset: resetStore } = useSupplierStore()

  const handleAddOpenChange = (open: boolean): void => {
    setAddOpen(open)
    if (!open) resetStore()
  }

  const handleAddSubmit = async (values: SupplierFormValues): Promise<void> => {
    const response = await store(mapSupplierFormToStorePayload(values))

    if (response.success) {
      setAddOpen(false)
      resetStore()
      void refresh()
      toast.success('Supplier created successfully.')
    } else {
      toast.error(response.error || 'Failed to create supplier.')
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/inventory">
          <ArrowLeft />
          Inventory
        </Link>
      </Button>

      <PageHeader
        title="Supplier management"
        description="Configure vendors, contact information, payment terms, and replenish lead times."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Truck />
            Add supplier
          </Button>
        }
      />

      <SuppliersTable
        suppliers={suppliers}
        isLoading={isLoading}
        error={error}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        total={total}
        onChanged={() => void refresh()}
        onAddTriggered={() => setAddOpen(true)}
      />

      {/* Add Supplier Dialog */}
      <Dialog open={addOpen} onOpenChange={handleAddOpenChange}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Add New Supplier</DialogTitle>
            <DialogDescription>
              Create a new vendor profile to track contact details, payment terms, and lead times.
            </DialogDescription>
          </DialogHeader>

          <SupplierForm
            formId="add-supplier-form"
            defaultValues={{
              name: '',
              contact_name: '',
              email: '',
              phone: '',
              address: '',
              payment_terms: '',
              lead_time_days: null
            }}
            onSubmit={handleAddSubmit}
            onCancel={() => setAddOpen(false)}
            submitLabel={isStoring ? 'Creating...' : 'Create Supplier'}
            isLoading={isStoring}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SupplierWorkspace
export { SupplierWorkspace }
