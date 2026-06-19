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
import type { StockTransferDTO } from '@shared/transfer/types'
import type { LocationDTO } from '@shared/location/types'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { getTransferColumns } from './columns'

type TransfersTableProps = {
  records: StockTransferDTO[]
  locations: LocationDTO[]
  selectedFromLocationId: string
  onFromLocationChange: (value: string) => void
  selectedToLocationId: string
  onToLocationChange: (value: string) => void
  selectedStatus: string
  onStatusChange: (value: string) => void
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
  onViewDetails: (transfer: StockTransferDTO) => void
}

export function TransfersTable({
  records,
  locations,
  selectedFromLocationId,
  onFromLocationChange,
  selectedToLocationId,
  onToLocationChange,
  selectedStatus,
  onStatusChange,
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
  onViewDetails
}: TransfersTableProps): React.ReactNode {
  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load stock transfers log')
    }
  }, [error])

  const columns = React.useMemo(() => getTransferColumns(onViewDetails), [onViewDetails])

  return (
    <div className="space-y-4">
      {/* Filter panel */}
      <div className="flex flex-col gap-4 bg-card p-4 rounded-lg border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* From Location Filter */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="transfer-from-select" className="text-xs font-semibold text-muted-foreground uppercase">
              Origin Location (From)
            </label>
            <Select value={selectedFromLocationId} onValueChange={onFromLocationChange}>
              <SelectTrigger id="transfer-from-select" className="w-full">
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

          {/* To Location Filter */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="transfer-to-select" className="text-xs font-semibold text-muted-foreground uppercase">
              Destination Location (To)
            </label>
            <Select value={selectedToLocationId} onValueChange={onToLocationChange}>
              <SelectTrigger id="transfer-to-select" className="w-full">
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

          {/* Status Filter */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="transfer-status-select" className="text-xs font-semibold text-muted-foreground uppercase">
              Filter by Status
            </label>
            <Select value={selectedStatus} onValueChange={onStatusChange}>
              <SelectTrigger id="transfer-status-select" className="w-full">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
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
          columns={columns}
          data={error ? [] : records}
          enableSearch
          searchPlaceholder="Search transfer order number..."
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          isLoading={isLoading}
          sorting={sorting}
          onSortingChange={onSortingChange}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          pageCount={Math.ceil(total / pagination.pageSize)}
          emptyMessage={error ? 'Failed to load transfers.' : 'No transfer records match your search.'}
          emptyContent={
            <EmptyState
              className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
              icon={ClipboardList}
              title={error ? 'Failed to load' : 'No transfers found'}
              description={
                error
                  ? 'An error occurred while fetching transfers.'
                  : 'Create transfer orders to transit stock between store locations.'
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
