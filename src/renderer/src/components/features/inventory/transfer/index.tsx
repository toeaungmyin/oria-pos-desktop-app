import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import type { SortingState } from '@tanstack/react-table'
import type { StockTransferDTO } from '@shared/transfer/types'
import { useDebounce } from '@renderer/hooks/use-debounce'
import { useLocations } from '../location/hooks'
import { useTransfers } from './hooks'
import { CreateTransferDialog, TransferDetailDialog, TransfersTable } from './components'

function TransferWorkspace(): React.ReactNode {
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [selectedTransfer, setSelectedTransfer] = React.useState<StockTransferDTO | null>(null)
  const [detailDialogOpen, setDetailDialogOpen] = React.useState(false)

  const [fromLocationId, setFromLocationId] = React.useState('all')
  const [toLocationId, setToLocationId] = React.useState('all')
  const [status, setStatus] = React.useState('all')
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  // 1. Fetch available locations for the filters and creation form
  const { locations, isLoading: isLoadingLocs } = useLocations({ pageSize: 1000 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  // 2. Fetch stock transfers history log
  const { records, total, isLoading, error, refresh } = useTransfers({
    search: debouncedSearch,
    from_location_id: fromLocationId === 'all' ? null : fromLocationId,
    to_location_id: toLocationId === 'all' ? null : toLocationId,
    status: status === 'all' ? null : (status as any),
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  const handleViewDetails = (transfer: StockTransferDTO): void => {
    setSelectedTransfer(transfer)
    setDetailDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Button variant="ghost" size="sm" className="w-fit" asChild>
          <Link to="/inventory">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Inventory
          </Link>
        </Button>
        <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Transfer
        </Button>
      </div>

      <PageHeader
        title="Inter-Location Stock Transfers"
        description="Ship, transit, and receive stock between warehouse units and retail outlet locations."
      />

      <TransfersTable
        records={records}
        locations={locations}
        selectedFromLocationId={fromLocationId}
        onFromLocationChange={setFromLocationId}
        selectedToLocationId={toLocationId}
        onToLocationChange={setToLocationId}
        selectedStatus={status}
        onStatusChange={setStatus}
        isLoading={isLoading || isLoadingLocs}
        error={error}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        total={total}
        onChanged={() => void refresh()}
        onViewDetails={handleViewDetails}
      />

      {/* Form Dialog for Creation */}
      <CreateTransferDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        locations={locations}
        onCreated={() => void refresh()}
      />

      {/* Details View Dialog */}
      <TransferDetailDialog
        transfer={selectedTransfer}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onChanged={() => void refresh()}
      />
    </div>
  )
}

export default TransferWorkspace
export { TransferWorkspace }
