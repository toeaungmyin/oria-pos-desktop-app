import type { ColumnDef } from '@tanstack/react-table'
import type { SupplierDTO } from '@shared/supplier/types'
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header'
import { SupplierRowActions } from './actions'

type CreateSupplierColumnsOptions = {
  onChanged: () => void
}

export function createSupplierColumns({
  onChanged
}: CreateSupplierColumnsOptions): ColumnDef<SupplierDTO>[] {
  return [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Supplier Name" />,
      cell: ({ row }) => <span className="font-medium text-foreground">{row.getValue('name')}</span>
    },
    {
      accessorKey: 'contact_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Contact Person" />,
      cell: ({ row }) => {
        const contact = row.getValue('contact_name') as string | null
        return <span className="text-muted-foreground">{contact ?? '—'}</span>
      }
    },
    {
      accessorKey: 'phone',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
      cell: ({ row }) => {
        const phone = row.getValue('phone') as string | null
        return <span className="text-muted-foreground">{phone ?? '—'}</span>
      }
    },
    {
      accessorKey: 'email',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      cell: ({ row }) => {
        const email = row.getValue('email') as string | null
        return <span className="text-muted-foreground">{email ?? '—'}</span>
      }
    },
    {
      accessorKey: 'payment_terms',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Payment Terms" />,
      cell: ({ row }) => {
        const terms = row.getValue('payment_terms') as string | null
        return <span className="text-muted-foreground">{terms ?? '—'}</span>
      }
    },
    {
      accessorKey: 'lead_time_days',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Lead Time" />,
      cell: ({ row }) => {
        const days = row.getValue('lead_time_days') as number | null
        if (days === null || days === undefined) return <span className="text-muted-foreground">—</span>
        return <span className="text-muted-foreground font-mono">{days} {days === 1 ? 'day' : 'days'}</span>
      }
    },
    {
      id: 'actions',
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <SupplierRowActions supplier={row.original} onChanged={onChanged} />
      ),
      meta: {
        className: 'w-[4.5rem] text-right'
      }
    }
  ]
}
