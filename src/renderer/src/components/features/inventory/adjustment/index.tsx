import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import type { SortingState } from '@tanstack/react-table'

import { useDebounce } from '@renderer/hooks/use-debounce'
import { useLocations } from '../location/hooks'
import { useAdjustments } from './hooks'
import { AdjustmentsTable } from './components'

function AdjustmentWorkspace(): React.ReactNode {
  const [selectedLocationId, setSelectedLocationId] = React.useState('all')
  const [selectedReason, setSelectedReason] = React.useState('all')
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  // 1. Fetch available locations for the filter
  const { locations, isLoading: isLoadingLocs } = useLocations({ pageSize: 1000 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  // 2. Fetch adjustments history log
  const { records, total, isLoading, error, refresh } = useAdjustments({
    search: debouncedSearch,
    location_id: selectedLocationId === 'all' ? null : selectedLocationId,
    reason: selectedReason === 'all' ? null : (selectedReason as any),
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/inventory">
          <ArrowLeft />
          Inventory
        </Link>
      </Button>

      <PageHeader
        title="Stock adjustments log"
        description="View manual overrides, audit corrections, spoilage records, and theft/loss reports."
      />

      <AdjustmentsTable
        records={records}
        locations={locations}
        selectedLocationId={selectedLocationId}
        onLocationChange={setSelectedLocationId}
        selectedReason={selectedReason}
        onReasonChange={setSelectedReason}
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
      />
    </div>
  )
}

export default AdjustmentWorkspace
export { AdjustmentWorkspace }
