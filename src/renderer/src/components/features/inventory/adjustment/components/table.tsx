import * as React from 'react'
import { ClipboardList } from 'lucide-react'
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
import type { StockAdjustmentDTO } from '@shared/adjustment/types'
import type { LocationDTO } from '@shared/location/types'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { adjustmentColumns } from './columns'

type AdjustmentsTableProps = {
  records: StockAdjustmentDTO[]
  locations: LocationDTO[]
  selectedLocationId: string
  onLocationChange: (value: string) => void
  selectedReason: string
  onReasonChange: (value: string) => void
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
}

export function AdjustmentsTable({
  records,
  locations,
  selectedLocationId,
  onLocationChange,
  selectedReason,
  onReasonChange,
  isLoading,
  error,
  searchQuery,
  onSearchQueryChange,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  total,
  onChanged
}: AdjustmentsTableProps): React.ReactNode {
  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load adjustments log')
    }
  }, [error])

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-card p-4 rounded-lg border">
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Location Filter */}
          <div className="flex flex-col gap-1.5 w-full sm:w-64">
            <label htmlFor="adjust-location-select" className="text-xs font-semibold text-muted-foreground uppercase">
              Filter by Location
            </label>
            <Select value={selectedLocationId} onValueChange={onLocationChange}>
              <SelectTrigger id="adjust-location-select" className="w-full">
                <SelectValue placeholder="All locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All locations</SelectItem>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {loc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reason Filter */}
          <div className="flex flex-col gap-1.5 w-full sm:w-64">
            <label htmlFor="adjust-reason-select" className="text-xs font-semibold text-muted-foreground uppercase">
              Filter by Reason
            </label>
            <Select value={selectedReason} onValueChange={onReasonChange}>
              <SelectTrigger id="adjust-reason-select" className="w-full">
                <SelectValue placeholder="All reasons" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All reasons</SelectItem>
                <SelectItem value="COUNT_DISCREPANCY">Count Discrepancy (Audit)</SelectItem>
                <SelectItem value="SPOILAGE">Spoilage</SelectItem>
                <SelectItem value="THEFT">Theft</SelectItem>
                <SelectItem value="LOSS">Loss</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
          columns={adjustmentColumns}
          data={error ? [] : records}
          enableSearch
          searchPlaceholder="Search product, SKU, or approval name..."
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          isLoading={isLoading}
          sorting={sorting}
          onSortingChange={onSortingChange}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          pageCount={Math.ceil(total / pagination.pageSize)}
          emptyMessage={error ? 'Failed to load adjustments.' : 'No adjustment records match your search.'}
          emptyContent={
            <EmptyState
              className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
              icon={ClipboardList}
              title={error ? 'Failed to load' : 'No adjustments logged'}
              description={
                error
                  ? 'An error occurred while fetching adjustments.'
                  : 'Manual stock overrides, spoilage, or audit adjustments will appear here.'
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
