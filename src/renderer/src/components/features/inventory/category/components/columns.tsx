import type { ColumnDef } from '@tanstack/react-table'
import type { CategoryDTO } from '@shared/category/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { CategoryRowActions } from './actions'

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))
}

type CreateCategoryColumnsOptions = {
  categories: CategoryDTO[]
  onChanged: () => void
}

export function createCategoryColumns({
  categories,
  onChanged
}: CreateCategoryColumnsOptions): ColumnDef<CategoryDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category Name" />,
      cell: ({ row }) => (
        <span className="font-medium text-foreground">{row.getValue('name')}</span>
      )
    },
    {
      accessorKey: 'parent_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Parent Category" />,
      cell: ({ row }) => {
        const parentName = row.getValue('parent_name') as string | null
        return <span className="text-muted-foreground">{parentName ?? '—'}</span>
      }
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Created at" />,
      cell: ({ row }) => (
        <span className="text-caption text-muted-foreground tabular-nums">
          {formatDateTime(row.getValue('created_at'))}
        </span>
      )
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <CategoryRowActions
          category={row.original}
          categories={categories}
          onChanged={onChanged}
        />
      ),
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}
