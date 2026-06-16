import * as React from 'react'
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table'
import { LoaderCircle, Search } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { DataTablePagination } from '@/components/ui/data-table-pagination'

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchPlaceholder?: string
  emptyMessage?: string
  emptyContent?: React.ReactNode
  className?: string
  enableSearch?: boolean
  searchQuery?: string
  onSearchQueryChange?: (value: string) => void
  isLoading?: boolean
  sorting?: SortingState
  onSortingChange?: React.Dispatch<React.SetStateAction<SortingState>>
  pagination?: { pageIndex: number; pageSize: number }
  onPaginationChange?: React.Dispatch<React.SetStateAction<{ pageIndex: number; pageSize: number }>>
  pageCount?: number
}

function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = 'Search…',
  emptyMessage = 'No results.',
  emptyContent,
  className,
  enableSearch = false,
  searchQuery,
  onSearchQueryChange,
  isLoading = false,
  sorting: controlledSorting,
  onSortingChange: controlledOnSortingChange,
  pagination: controlledPagination,
  onPaginationChange: controlledOnPaginationChange,
  pageCount
}: DataTableProps<TData, TValue>): React.ReactNode {
  const [localSorting, setLocalSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [localGlobalFilter, setLocalGlobalFilter] = React.useState('')
  const [localPagination, setLocalPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const isControlledSearch = searchQuery !== undefined && onSearchQueryChange !== undefined
  const globalFilter = isControlledSearch ? searchQuery : localGlobalFilter
  const setGlobalFilter = isControlledSearch ? onSearchQueryChange : setLocalGlobalFilter

  const isControlledSorting = controlledSorting !== undefined && controlledOnSortingChange !== undefined
  const sorting = isControlledSorting ? controlledSorting : localSorting
  const setSorting = isControlledSorting ? controlledOnSortingChange : setLocalSorting

  const isControlledPagination = controlledPagination !== undefined && controlledOnPaginationChange !== undefined
  const pagination = isControlledPagination ? controlledPagination : localPagination
  const setPagination = isControlledPagination ? controlledOnPaginationChange : setLocalPagination

  const table = useReactTable({
    data,
    columns,
    pageCount: isControlledPagination ? pageCount : undefined,
    manualPagination: isControlledPagination,
    manualSorting: isControlledSorting,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: isControlledSorting ? undefined : getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: 'includesString',
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter: isControlledSearch ? '' : globalFilter,
      pagination
    }
  })

  return (
    <div className={cn('space-y-4', className)}>
      {enableSearch ? (
        <div className="relative max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9 pr-9"
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
          />
          {isLoading ? (
            <LoaderCircle className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : null}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-fluent-rest">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={header.column.columnDef.meta?.className}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={cn(isLoading && 'opacity-50 transition-opacity duration-200')}>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  {data.length === 0 && emptyContent ? (
                    emptyContent
                  ) : (
                    <div className="flex h-24 items-center justify-center text-center text-muted-foreground">
                      {emptyMessage}
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination table={table} />
    </div>
  )
}

export { DataTable }
