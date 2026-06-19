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
import { PurchaseOrdersTable, PurchaseOrderDetailDialog } from './components'
import { PurchaseOrderForm } from './components/form'
import { usePurchaseOrderStore, usePurchaseOrders } from './hooks'
import { useSuppliers } from '../supplier/hooks'
import { useLocations } from '../location/hooks'
import { useFormatCurrency } from '@/lib/currency'
import { mapPurchaseOrderFormToStorePayload } from '@shared/purchase-order/schemas'
import type { PurchaseOrderDTO } from '@shared/purchase-order/types'

function PurchaseOrderWorkspace(): React.ReactNode {
  const formatCost = useFormatCurrency()

  const [addOpen, setAddOpen] = React.useState(false)
  const [selectedPO, setSelectedPO] = React.useState<PurchaseOrderDTO | null>(null)
  const [detailOpen, setDetailOpen] = React.useState(false)

  // Filters State
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [supplierFilter, setSupplierFilter] = React.useState<string | null>(null)
  const [statusFilter, setStatusFilter] = React.useState<string | null>(null)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  // Fetch Suppliers for dropdown
  const { suppliers } = useSuppliers({ pageSize: 1000 })
  // Fetch Locations for receiving stock destination list
  const { locations } = useLocations({ pageSize: 1000 })

  // Fetch paginated POs
  const { records, total, isLoading, error, refresh } = usePurchaseOrders({
    search: debouncedSearch,
    supplier_id: supplierFilter,
    status: statusFilter as any,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  const { store, isLoading: isStoring, reset: resetStore } = usePurchaseOrderStore()

  const handleAddOpenChange = (open: boolean): void => {
    setAddOpen(open)
    if (!open) resetStore()
  }

  const handleAddSubmit = async (values: any): Promise<void> => {
    const response = await store(mapPurchaseOrderFormToStorePayload(values))

    if (response.success) {
      setAddOpen(false)
      resetStore()
      void refresh()
      toast.success('Purchase order created successfully.')
    } else {
      toast.error(response.error || 'Failed to create purchase order.')
    }
  }

  const handleViewDetails = (po: PurchaseOrderDTO): void => {
    setSelectedPO(po)
    setDetailOpen(true)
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
        title="Purchase orders"
        description="Manage vendor procurements, track order shipments, and receive product inventory stock."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Truck />
            Create purchase order
          </Button>
        }
      />

      <PurchaseOrdersTable
        records={records}
        suppliers={suppliers}
        isLoading={isLoading}
        error={error}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        supplierFilter={supplierFilter}
        onSupplierFilterChange={setSupplierFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        total={total}
        onChanged={() => void refresh()}
        onAddTriggered={() => setAddOpen(true)}
        formatCost={formatCost}
        onViewDetails={handleViewDetails}
      />

      {/* Add PO Dialog */}
      <Dialog open={addOpen} onOpenChange={handleAddOpenChange}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col p-6">
          <DialogHeader>
            <DialogTitle>Create purchase order</DialogTitle>
            <DialogDescription>
              Draft a new purchase order for supplier procurement restocks.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-auto pr-1">
            <PurchaseOrderForm
              formId="add-po-form"
              suppliers={suppliers}
              onSubmit={handleAddSubmit}
              onCancel={() => setAddOpen(false)}
              submitLabel={isStoring ? 'Creating...' : 'Create purchase order'}
              isLoading={isStoring}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {detailOpen && selectedPO && (
        <PurchaseOrderDetailDialog
          open={detailOpen}
          onOpenChange={setDetailOpen}
          po={selectedPO}
          locations={locations}
          onChanged={() => {
            void refresh()
            setSelectedPO(null)
          }}
        />
      )}
    </div>
  )
}

export default PurchaseOrderWorkspace
export { PurchaseOrderWorkspace }
