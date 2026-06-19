import * as React from 'react'
import { Trash2, ClipboardList } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import type { SupplierDTO } from '@shared/supplier/types'
import { useFormatCurrency } from '@/lib/currency'

type PurchaseOrderFormItem = {
  variant_id: string
  product_name: string
  sku: string
  attribute_summary: string | null
  quantity_ordered: number
  unit_cost: number // Decimal in UI (e.g. 12.50)
}

type PurchaseOrderFormProps = {
  formId: string
  onSubmit: (values: {
    supplier_id: string
    order_number: string
    expected_date: string
    items: PurchaseOrderFormItem[]
  }) => Promise<void>
  onCancel: () => void
  submitLabel: string
  isLoading: boolean
  suppliers: SupplierDTO[]
}

type FlatVariant = {
  id: string
  product_name: string
  sku: string
  attribute_summary: string | null
  cost_price_decimal: number
}

export function PurchaseOrderForm({
  formId,
  onSubmit,
  onCancel,
  submitLabel,
  isLoading,
  suppliers
}: PurchaseOrderFormProps): React.ReactNode {
  const formatCurrency = useFormatCurrency()

  const [supplierId, setSupplierId] = React.useState<string>('')
  const [orderNumber, setOrderNumber] = React.useState<string>('')
  const [expectedDate, setExpectedDate] = React.useState<string>('')
  const [selectedItems, setSelectedItems] = React.useState<PurchaseOrderFormItem[]>([])

  // Autocomplete state
  const [flatVariants, setFlatVariants] = React.useState<FlatVariant[]>([])
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showSuggestions, setShowSuggestions] = React.useState(false)
  const suggestionsRef = React.useRef<HTMLDivElement>(null)

  // Load all products and flatten variants
  React.useEffect(() => {
    let active = true
    const fetchProducts = async (): Promise<void> => {
      try {
        if (!window.api?.product?.index) return
        const response = await window.api.product.index({ pageSize: 1000 })
        if (active && response.success) {
          // Flatten variants
          const flat: FlatVariant[] = []
          for (const prod of response.data.products) {
            if (prod.status !== 'ACTIVE' || prod.deleted_at) continue
            for (const v of prod.variants) {
              if (v.deleted_at) continue
              const attribute_summary = v.attribute_values && v.attribute_values.length > 0
                ? v.attribute_values
                    .map((av) => `${av.key_name ?? ''}: ${av.value}`)
                    .join(' / ')
                : null
              flat.push({
                id: v.id,
                product_name: prod.name,
                sku: v.sku,
                attribute_summary,
                cost_price_decimal: v.cost_price / 100 // Convert cents to decimal
              })
            }
          }
          setFlatVariants(flat)
        }
      } catch (err) {
        console.error(err)
      }
    }
    void fetchProducts()
    return () => {
      active = false
    }
  }, [])

  // Close suggestions on click outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Filter suggestion list
  const filteredSuggestions = React.useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return []
    return flatVariants.filter(
      (v) =>
        (v.sku.toLowerCase().includes(query) || v.product_name.toLowerCase().includes(query)) &&
        !selectedItems.some((item) => item.variant_id === v.id)
    ).slice(0, 10) // Limit to 10 suggestions
  }, [searchQuery, flatVariants, selectedItems])

  const handleAddItem = (variant: FlatVariant): void => {
    setSelectedItems((prev) => [
      ...prev,
      {
        variant_id: variant.id,
        product_name: variant.product_name,
        sku: variant.sku,
        attribute_summary: variant.attribute_summary,
        quantity_ordered: 1,
        unit_cost: variant.cost_price_decimal
      }
    ])
  }

  const handleRemoveItem = (variantId: string): void => {
    setSelectedItems((prev) => prev.filter((item) => item.variant_id !== variantId))
  }

  const handleQuantityChange = (variantId: string, value: string): void => {
    const qty = parseFloat(value)
    if (isNaN(qty) || qty <= 0) return
    setSelectedItems((prev) =>
      prev.map((item) => (item.variant_id === variantId ? { ...item, quantity_ordered: qty } : item))
    )
  }

  const handleCostChange = (variantId: string, value: string): void => {
    const cost = parseFloat(value)
    if (isNaN(cost) || cost < 0) return
    setSelectedItems((prev) =>
      prev.map((item) => (item.variant_id === variantId ? { ...item, unit_cost: cost } : item))
    )
  }

  const handleFormSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    if (!supplierId) {
      toast.error('Please select a supplier.')
      return
    }

    if (selectedItems.length === 0) {
      toast.error('Please add at least one product variant to order.')
      return
    }

    await onSubmit({
      supplier_id: supplierId,
      order_number: orderNumber,
      expected_date: expectedDate,
      items: selectedItems
    })
  }

  const grandTotalCost = selectedItems.reduce(
    (sum, item) => sum + item.quantity_ordered * item.unit_cost,
    0
  )

  const selectedItemsColumns = React.useMemo<ColumnDef<PurchaseOrderFormItem>[]>(() => [
    {
      accessorKey: 'product_name',
      header: 'Product variant',
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-foreground text-sm">{item.product_name}</span>
            {item.attribute_summary && (
              <span className="text-xs text-muted-foreground">{item.attribute_summary}</span>
            )}
          </div>
        )
      }
    },
    {
      accessorKey: 'sku',
      header: 'SKU',
      cell: ({ row }) => <span className="font-roboto text-xs">{row.original.sku}</span>
    },
    {
      id: 'unit_cost',
      header: () => <div className="text-right">Unit cost</div>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Input
              type="number"
              min="0"
              step="0.01"
              className="h-8 w-28 text-right text-sm font-mono"
              value={item.unit_cost}
              onChange={(e) => handleCostChange(item.variant_id, e.target.value)}
              disabled={isLoading}
            />
          </div>
        )
      }
    },
    {
      id: 'quantity_ordered',
      header: () => <div className="text-right">Order quantity</div>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center justify-end">
            <Input
              type="number"
              min="1"
              className="h-8 w-24 text-right text-sm font-mono"
              value={item.quantity_ordered}
              onChange={(e) => handleQuantityChange(item.variant_id, e.target.value)}
              disabled={isLoading}
            />
          </div>
        )
      }
    },
    {
      id: 'line_total',
      header: () => <div className="text-right">Line total</div>,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="text-right font-mono text-sm font-semibold tabular-nums text-foreground">
            {formatCurrency(Math.round(item.quantity_ordered * item.unit_cost * 100))}
          </div>
        )
      }
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md"
              onClick={() => handleRemoveItem(item.variant_id)}
              disabled={isLoading}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        )
      }
    }
  ], [selectedItems, isLoading])

  return (
    <form id={formId} onSubmit={handleFormSubmit} className="space-y-6 flex flex-col min-h-0" noValidate>
      {/* Header Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="supplier-select" className="text-xs font-semibold text-muted-foreground uppercase">
            Supplier
          </label>
          <Select value={supplierId} onValueChange={setSupplierId} disabled={isLoading}>
            <SelectTrigger id="supplier-select" className="w-full">
              <SelectValue placeholder="Select supplier" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="po-number" className="text-xs font-semibold text-muted-foreground uppercase">
            PO number (optional)
          </label>
          <Input
            id="po-number"
            type="text"
            placeholder="Auto-generated if empty"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="expected-date" className="text-xs font-semibold text-muted-foreground uppercase">
            Expected date (optional)
          </label>
          <Input
            id="expected-date"
            type="date"
            value={expectedDate}
            onChange={(e) => setExpectedDate(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Suggestion Autocomplete Panel */}
      <div className="space-y-3 bg-muted/40 p-4 rounded-lg border relative" ref={suggestionsRef}>
        <div className="flex flex-col gap-1.5 relative">
          <label htmlFor="item-search" className="text-xs font-semibold text-muted-foreground uppercase">
            Add product variant
          </label>
          <div className="relative">
            <Input
              id="item-search"
              type="text"
              className="w-full bg-card pr-8"
              placeholder="Type SKU or product name to search..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() => setShowSuggestions(true)}
              disabled={isLoading}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs cursor-pointer bg-transparent border-none"
              >
                Clear
              </button>
            )}
          </div>

          {/* Suggestions Dropdown */}
          {showSuggestions && searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-card border rounded-md shadow-lg z-50 p-1">
              {filteredSuggestions.length > 0 ? (
                <Table>
                  <TableBody>
                    {filteredSuggestions.map((variant) => (
                      <TableRow
                        key={variant.id}
                        className="hover:bg-muted/80 cursor-pointer transition-colors"
                        onClick={() => {
                          handleAddItem(variant)
                          setSearchQuery('')
                          setShowSuggestions(false)
                        }}
                      >
                        <TableCell className="py-2">
                          <div className="flex flex-col">
                            <span className="font-semibold text-xs text-foreground">{variant.product_name}</span>
                            {variant.attribute_summary && (
                              <span className="text-[10px] text-muted-foreground">{variant.attribute_summary}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-roboto text-xs py-2">{variant.sku}</TableCell>
                        <TableCell className="text-right py-2 text-xs font-mono text-muted-foreground">
                          Default: {formatCurrency(Math.round(variant.cost_price_decimal * 100))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-4 text-center text-xs text-muted-foreground">
                  No matching active variants found.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Selected Items List */}
      <DataTable
        columns={selectedItemsColumns}
        data={selectedItems}
        emptyContent={
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <ClipboardList className="size-8 text-muted-foreground/60 mb-2" />
            <p className="text-sm font-medium">No items selected</p>
            <p className="text-xs text-muted-foreground max-w-xs mt-1">
              Search and add product variants above to build your purchase order list.
            </p>
          </div>
        }
      />

      {/* Summary Footer bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-t pt-4 gap-4">
        <div className="text-sm text-foreground font-semibold flex items-baseline gap-2">
          <span>Total purchase cost:</span>
          <span className="text-lg font-mono text-primary font-bold tabular-nums">
            {formatCurrency(Math.round(grandTotalCost * 100))}
          </span>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" disabled={isLoading} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading || selectedItems.length === 0}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}
