import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, FolderPlus } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { CategoriesTable } from './components'
import { CategoryForm } from './components/form'
import { useCategoryStore, useCategories } from './hooks'
import {
  mapCategoryFormToStorePayload,
  type CategoryFormValues
} from '@shared/category/schemas'

function CategoryWorkspace(): React.ReactNode {
  const [addOpen, setAddOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  // Load categories list for dropdown and table population using debounced database search
  const {
    categories,
    total,
    isLoading,
    error,
    refresh
  } = useCategories({
    search: debouncedSearch,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  // Load a separate full categories list for the parent dropdown populating (unpaginated/large page size)
  const { categories: allCategories } = useCategories({ pageSize: 1000 })

  const { store, error: storeError, isLoading: isStoring, reset: resetStore } = useCategoryStore()

  const handleAddOpenChange = (open: boolean): void => {
    setAddOpen(open)
    if (!open) resetStore()
  }

  const handleAddSubmit = async (values: CategoryFormValues): Promise<void> => {
    const response = await store(mapCategoryFormToStorePayload(values))

    if (response.success) {
      setAddOpen(false)
      resetStore()
      void refresh()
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
        title="Category management"
        description="Configure product grouping categories, structure hierarchies, and organize catalog classifications."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <FolderPlus />
            Add category
          </Button>
        }
      />

      <CategoriesTable
        categories={categories}
        allCategories={allCategories}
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

      {/* Add Category Dialog */}
      <Dialog open={addOpen} onOpenChange={handleAddOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Create a classification and assign parent category hierarchies.
            </DialogDescription>
          </DialogHeader>

          {storeError ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to create category</AlertTitle>
              <AlertDescription>{storeError}</AlertDescription>
            </Alert>
          ) : null}

          <CategoryForm
            formId="add-category-form"
            defaultValues={{
              name: '',
              parent_id: 'none'
            }}
            onSubmit={handleAddSubmit}
            onCancel={() => setAddOpen(false)}
            submitLabel={isStoring ? 'Creating...' : 'Create Category'}
            isLoading={isStoring}
            categories={allCategories}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CategoryWorkspace
export { CategoryWorkspace }
