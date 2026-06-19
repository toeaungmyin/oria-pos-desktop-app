import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'

import type { SortingState } from '@tanstack/react-table'

import { useDebounce } from '@renderer/hooks/use-debounce'
import { useLocations } from '../location/hooks'
import { useStockLevels } from './hooks'
import { StockTable, AdjustStockDialog, ReorderLevelDialog } from './components'
import type { StockItemDTO } from '@shared/stock/types'

function StockWorkspace(): React.ReactNode {
  const [selectedLocationId, setSelectedLocationId] = React.useState('')
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  // Modal Dialog States
  const [adjustOpen, setAdjustOpen] = React.useState(false)
  const [reorderOpen, setReorderOpen] = React.useState(false)
  const [activeItem, setActiveItem] = React.useState<StockItemDTO | null>(null)

  // 1. Fetch available locations
  const { locations, isLoading: isLoadingLocs } = useLocations({ pageSize: 1000 })

  // 2. Select first location as default
  React.useEffect(() => {
    if (locations.length > 0 && !selectedLocationId) {
      setSelectedLocationId(locations[0].id)
    }
  }, [locations, selectedLocationId])

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  // 3. Fetch stock levels for active location
  const { records, total, isLoading, error, refresh } = useStockLevels({
    location_id: selectedLocationId,
    search: debouncedSearch,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  const handleAdjustTrigger = (item: StockItemDTO): void => {
    setActiveItem(item)
    setAdjustOpen(true)
  }

  const handleReorderTrigger = (item: StockItemDTO): void => {
    setActiveItem(item)
    setReorderOpen(true)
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
        title="Stock levels"
        description="Monitor physical inventory levels, set restock triggers, and record manual stock audits."
      />

      <StockTable
        records={records}
        locations={locations}
        selectedLocationId={selectedLocationId}
        onLocationChange={setSelectedLocationId}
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
        onAdjustTriggered={handleAdjustTrigger}
        onReorderTriggered={handleReorderTrigger}
      />

      {/* Adjust Dialog */}
      {activeItem && (
        <AdjustStockDialog
          open={adjustOpen}
          onOpenChange={setAdjustOpen}
          stockItem={activeItem}
          onChanged={() => void refresh()}
        />
      )}

      {/* Reorder Threshold Dialog */}
      {activeItem && (
        <ReorderLevelDialog
          open={reorderOpen}
          onOpenChange={setReorderOpen}
          stockItem={activeItem}
          onChanged={() => void refresh()}
        />
      )}
    </div>
  )
}

export default StockWorkspace
export { StockWorkspace }
