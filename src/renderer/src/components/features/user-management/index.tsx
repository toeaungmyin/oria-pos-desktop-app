import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, UserPlus } from 'lucide-react'
import type { SortingState } from '@tanstack/react-table'

import { Button } from '@/components/ui/button'
import { PageHeader } from '@renderer/components/features/design/page-header'
import { useDebounce } from '@renderer/hooks/use-debounce'

import { UsersTable } from './components'
import { useUsers } from './hooks'

/** User management screen — accessed from the settings navigation dashboard. */
function UserManagement(): React.ReactNode {
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const sortBy = sorting[0]?.id
  const sortOrder = sorting[0]?.desc ? ('desc' as const) : ('asc' as const)

  const {
    users,
    total,
    isLoading,
    error,
    refresh
  } = useUsers({
    search: debouncedSearch,
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    sortBy,
    sortOrder
  })

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link to="/settings">
          <ArrowLeft />
          Settings
        </Link>
      </Button>

      <PageHeader
        title="User management"
        description="Review registered accounts, search by email, and manage user access from one roster."
        actions={
          <Button asChild>
            <Link to="/user-management/create">
              <UserPlus />
              Add user
            </Link>
          </Button>
        }
      />

      <UsersTable
        users={users}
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

export default UserManagement
