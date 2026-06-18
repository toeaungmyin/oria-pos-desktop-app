import * as React from 'react'
import { Package, PackagePlus } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Skeleton } from '@/components/ui/skeleton'
import type { SortingState } from '@tanstack/react-table'
import type { ProductDTO } from '@shared/product/types'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { createProductColumns } from './columns'
import { Link } from '@tanstack/react-router'

type ProductsTableProps = {
  products: ProductDTO[]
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

export function ProductsTable({
  products,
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
}: ProductsTableProps): React.ReactNode {
  const columns = React.useMemo(() => createProductColumns({ onChanged }), [onChanged])

  const [hasLoadedOnce, setHasLoadedOnce] = React.useState(false)

  React.useEffect(() => {
    if (error) {
      toast.error(error || 'Unable to load products')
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
    <DataTable
      columns={columns}
      data={error ? [] : products}
      enableSearch
      searchPlaceholder="Search products or variant SKUs"
      searchQuery={searchQuery}
      onSearchQueryChange={onSearchQueryChange}
      isLoading={isLoading}
      sorting={sorting}
      onSortingChange={onSortingChange}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      pageCount={Math.ceil(total / pagination.pageSize)}
      emptyMessage={error ? 'Failed to load products.' : 'No products match your search.'}
      emptyContent={
        <EmptyState
          className="rounded-none border-0 border-dashed bg-transparent py-10 shadow-none"
          icon={Package}
          title={error ? 'Failed to load' : 'No products yet'}
          description={error ? 'An error occurred while fetching products.' : 'Create your first product template and variants to manage catalog item stock.'}
          action={
            <Button size="sm" asChild={!error} onClick={error ? onChanged : undefined}>
              {error ? (
                'Try again'
              ) : (
                <Link to="/inventory/products/create">
                  <PackagePlus />
                  Create product
                </Link>
              )}
            </Button>
          }
        />
      }
    />
  )
}
export default ProductsTable
