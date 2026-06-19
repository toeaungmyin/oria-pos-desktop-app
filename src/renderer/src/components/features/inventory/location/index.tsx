import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, MapPinned } from 'lucide-react'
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
import { LocationsTable } from './components'
import { LocationForm } from './components/form'
import { useLocationStore, useLocations } from './hooks'
import { mapLocationFormToStorePayload, type LocationFormValues } from '@shared/location/schemas'

function LocationWorkspace(): React.ReactNode {
  const [addOpen, setAddOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  const { locations, total, isLoading, error, refresh } = useLocations({
    search: debouncedSearch,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  const { store, isLoading: isStoring, reset: resetStore } = useLocationStore()

  const handleAddOpenChange = (open: boolean): void => {
    setAddOpen(open)
    if (!open) resetStore()
  }

  const handleAddSubmit = async (values: LocationFormValues): Promise<void> => {
    const response = await store(mapLocationFormToStorePayload(values))

    if (response.success) {
      setAddOpen(false)
      resetStore()
      void refresh()
      toast.success('Location created successfully.')
    } else {
      toast.error(response.error || 'Failed to create location.')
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
        title="Location management"
        description="Configure stores, warehouses, outlets, and physical storage locations for tracking stocks."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <MapPinned />
            Add location
          </Button>
        }
      />

      <LocationsTable
        locations={locations}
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

      {/* Add Location Dialog */}
      <Dialog open={addOpen} onOpenChange={handleAddOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Location</DialogTitle>
            <DialogDescription>
              Create a new physical or virtual location to track inventory.
            </DialogDescription>
          </DialogHeader>

          <LocationForm
            formId="add-location-form"
            defaultValues={{
              name: '',
              address: '',
              is_warehouse: false
            }}
            onSubmit={handleAddSubmit}
            onCancel={() => setAddOpen(false)}
            submitLabel={isStoring ? 'Creating...' : 'Create Location'}
            isLoading={isStoring}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LocationWorkspace
export { LocationWorkspace }
