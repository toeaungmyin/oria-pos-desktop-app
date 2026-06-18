import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, PackagePlus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import type { SortingState } from '@tanstack/react-table'

import { useDebounce } from '@renderer/hooks/use-debounce'
import { ProductsTable } from './components/table'
import { useProducts } from './hooks/use-products'

export function ProductWorkspace(): React.ReactNode {
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  const { products, total, isLoading, error, refresh } = useProducts({
    search: debouncedSearch,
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
        title="Products & variants"
        description="Configure product templates, manage sellable variant attributes, and track barcode items."
        actions={
          <Button asChild>
            <Link to="/inventory/products/create">
              <PackagePlus />
              Create product
            </Link>
          </Button>
        }
      />

      <ProductsTable
        products={products}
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
      />
    </div>
  )
}
export default ProductWorkspace
