import * as React from 'react'
import { Package } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import type { SortingState } from '@tanstack/react-table'
import type { StockItemDTO } from '@shared/stock/types'
import type { LocationDTO } from '@shared/location/types'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { createStockColumns } from './columns'

type StockTableProps = {
  records: StockItemDTO[]
  locations: LocationDTO[]
  selectedLocationId: string
  onLocationChange: (value: string) => void
  isLoading: boolean
  error: string | null
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  sorting: SortingState
  onSortingChange: React.Dispatch<React.SetStateAction<SortingState>>
  pagination: { pageIndex: number; pageSize: number }
  onPaginationChange: React.Dispatch<React.SetStateAction<{ pageIndex: number; pageSize: number }>>
  total: number
  onChanged: () => void
  onAdjustTriggered: (item: StockItemDTO) => void
  onReorderTriggered: (item: StockItemDTO) => void
}

export function StockTable({
  records,
  locations,
  selectedLocationId,
  onLocationChange,
  isLoading,
  error,
  searchQuery,
  onSearchQueryChange,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  total,
  onChanged,
  onAdjustTriggered,
  onReorderTriggered
}: StockTableProps): React.ReactNode {
  const columns = React.useMemo(
    () => createStockColumns({ onAdjust: onAdjustTriggered, onReorder: onReorderTriggered }),
    [onAdjustTriggered, onReorderTriggered]
  )

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load stock levels')
    }
  }, [error])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex flex-col gap-1.5 w-full sm:w-72">
          <label htmlFor="stock-location-select" className="text-xs font-semibold text-muted-foreground uppercase">
            Active Inventory Location
          </label>
          <Select value={selectedLocationId} onValueChange={onLocationChange}>
            <SelectTrigger id="stock-location-select" className="w-full">
              <SelectValue placeholder="Select location..." />
            </SelectTrigger>
            <SelectContent>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name} {loc.is_warehouse ? ' (Warehouse)' : ' (Store)'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && records.length === 0 ? (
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
      ) : (
        <DataTable
          columns={columns}
          data={error || !selectedLocationId ? [] : records}
          enableSearch
          searchPlaceholder="Search products or SKUs..."
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          isLoading={isLoading}
          sorting={sorting}
          onSortingChange={onSortingChange}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          pageCount={Math.ceil(total / pagination.pageSize)}
          emptyMessage={error ? 'Failed to load stock levels.' : 'No items match your search.'}
          emptyContent={
            <EmptyState
              className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
              icon={Package}
              title={error ? 'Failed to load' : 'No items found'}
              description={
                error
                  ? 'An error occurred while fetching stock levels.'
                  : 'Please check your filters, or verify that products have been configured.'
              }
              action={
                <Button size="sm" onClick={onChanged}>
                  Try again
                </Button>
              }
            />
          }
        />
      )}
    </div>
  )
}
