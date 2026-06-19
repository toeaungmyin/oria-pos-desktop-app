import * as React from 'react'
import { FileClock, Truck } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import type { SortingState } from '@tanstack/react-table'
import type { PurchaseOrderDTO } from '@shared/purchase-order/types'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { createPurchaseOrderColumns } from './columns'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { SupplierDTO } from '@shared/supplier/types'

type POTableProps = {
  records: PurchaseOrderDTO[]
  suppliers: SupplierDTO[]
  isLoading: boolean
  error: string | null
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  supplierFilter?: string | null
  onSupplierFilterChange?: (value: string | null) => void
  statusFilter?: string | null
  onStatusFilterChange?: (value: string | null) => void
  sorting: SortingState
  onSortingChange: React.Dispatch<React.SetStateAction<SortingState>>
  pagination: { pageIndex: number; pageSize: number }
  onPaginationChange: React.Dispatch<React.SetStateAction<{ pageIndex: number; pageSize: number }>>
  total: number
  onChanged: () => void
  onAddTriggered: () => void
  formatCost: (cents: number) => string
  onViewDetails: (po: PurchaseOrderDTO) => void
}

export function PurchaseOrdersTable({
  records,
  suppliers,
  isLoading,
  error,
  searchQuery,
  onSearchQueryChange,
  supplierFilter,
  onSupplierFilterChange,
  statusFilter,
  onStatusFilterChange,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  total,
  onChanged,
  onAddTriggered,
  formatCost,
  onViewDetails
}: POTableProps): React.ReactNode {
  const columns = React.useMemo(
    () => createPurchaseOrderColumns({ onViewDetails, formatCost }),
    [onViewDetails, formatCost]
  )

  const [hasLoadedOnce, setHasLoadedOnce] = React.useState(false)

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load purchase orders')
    }
  }, [error])

  if (!isLoading && !error && !hasLoadedOnce) {
    setHasLoadedOnce(true)
  }

  if (isLoading && !hasLoadedOnce) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 max-w-sm rounded-md" />
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-fluent-rest">
          <div className="space-y-0 divide-y divide-border">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 px-6 py-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filtering Toolbar */}
      <div className="flex items-center gap-2 flex-wrap bg-muted/20 p-3 rounded-lg border">
        {/* Supplier Filter dropdown */}
        <Select
          value={supplierFilter ?? 'ALL'}
          onValueChange={(val) => onSupplierFilterChange?.(val === 'ALL' ? null : val)}
        >
          <SelectTrigger className="w-[180px] h-9 text-xs bg-card">
            <SelectValue placeholder="All suppliers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All suppliers</SelectItem>
            {suppliers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter dropdown */}
        <Select
          value={statusFilter ?? 'ALL'}
          onValueChange={(val) => onStatusFilterChange?.(val === 'ALL' ? null : val as any)}
        >
          <SelectTrigger className="w-[160px] h-9 text-xs bg-card">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="PENDING">Pending (draft)</SelectItem>
            <SelectItem value="ORDERED">Ordered</SelectItem>
            <SelectItem value="PARTIAL">Partially received</SelectItem>
            <SelectItem value="RECEIVED">Received</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={error ? [] : records}
        enableSearch
        searchPlaceholder="Search PO # or supplier..."
        searchQuery={searchQuery}
        onSearchQueryChange={onSearchQueryChange}
        isLoading={isLoading}
        sorting={sorting}
        onSortingChange={onSortingChange}
        pagination={pagination}
        onPaginationChange={onPaginationChange}
        pageCount={Math.ceil(total / pagination.pageSize)}
        emptyMessage={error ? 'Failed to load purchase orders.' : 'No purchase orders match your filters.'}
        emptyContent={
          <EmptyState
            className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
            icon={FileClock}
            title={error ? 'Failed to load' : 'No purchase orders yet'}
            description={
              error
                ? 'An error occurred while fetching purchase orders.'
                : 'Create purchase orders to track inventory restock requests from vendors.'
            }
            action={
              <Button size="sm" onClick={error ? onChanged : onAddTriggered}>
                {error ? (
                  'Try again'
                ) : (
                  <>
                    <Truck />
                    Add purchase order
                  </>
                )}
              </Button>
            }
          />
        }
      />
    </div>
  )
}
