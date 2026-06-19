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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/ui/data-table'
import type { LocationDTO } from '@shared/location/types'
import type { StockItemDTO } from '@shared/stock/types'
import { useTransferStore } from '../hooks'


type CreateTransferDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  locations: LocationDTO[]
  onCreated: () => void
}

type SelectedTransferItem = {
  variant_id: string
  product_name: string
  sku: string
  attribute_summary: string | null
  quantity: number
  available_qty: number
}

export function CreateTransferDialog({
  open,
  onOpenChange,
  locations,
  onCreated
}: CreateTransferDialogProps): React.ReactNode {
  const { store, isLoading } = useTransferStore()

  const [fromLocationId, setFromLocationId] = React.useState<string>('')
  const [toLocationId, setToLocationId] = React.useState<string>('')
  const [selectedItems, setSelectedItems] = React.useState<SelectedTransferItem[]>([])

  // Available stock items at source location
  const [availableItems, setAvailableItems] = React.useState<StockItemDTO[]>([])
  const [isLoadingItems, setIsLoadingItems] = React.useState<boolean>(false)
  const [variantSearchQuery, setVariantSearchQuery] = React.useState('')
  const [showSuggestions, setShowSuggestions] = React.useState(false)
  const suggestionsRef = React.useRef<HTMLDivElement>(null)

  const selectedItemsColumns = React.useMemo<ColumnDef<SelectedTransferItem>[]>(() => [
    {
      accessorKey: 'product_name',
      header: 'Product Variant',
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
      accessorKey: 'available_qty',
      header: () => <div className="text-right">Available Qty</div>,
      cell: ({ row }) => (
        <div className="text-right tabular-nums text-muted-foreground text-sm">
          {row.original.available_qty}
        </div>
      )
    },
    {
      id: 'quantity',
      header: () => <div className="text-right">Transfer Qty</div>,
      cell: ({ row }) => {
        const item = row.original
        const isOverStock = item.quantity > item.available_qty
        return (
          <div className="flex items-center justify-end gap-2">
            {isOverStock && (
              <span className="text-xs text-amber-600 font-medium whitespace-nowrap animate-in fade-in duration-200">
                Exceeds stock
              </span>
            )}
            <Input
              type="number"
              min="1"
              className={`h-8 w-24 text-right text-sm ${isOverStock ? 'border-amber-500 focus-visible:ring-amber-500 bg-amber-50/20' : ''}`}
              value={item.quantity}
              onChange={(e) => handleQuantityChange(item.variant_id, e.target.value)}
              disabled={isLoading}
            />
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
        )
      }
    }
  ], [selectedItems, isLoading])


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

  // Reset when dialog opens/closes
  React.useEffect(() => {
    if (open) {
      setFromLocationId('')
      setToLocationId('')
      setSelectedItems([])
      setAvailableItems([])
      setVariantSearchQuery('')
      setShowSuggestions(false)
    }
  }, [open])

  // Load stock levels at source location when fromLocationId changes
  React.useEffect(() => {
    if (!fromLocationId) {
      setAvailableItems([])
      setSelectedItems([])
      return
    }

    let active = true
    const fetchSourceStock = async (): Promise<void> => {
      setIsLoadingItems(true)
      try {
        if (!window.api?.stock?.getLevels) {
          throw new Error('Stock API is not available')
        }
        const response = await window.api.stock.getLevels({
          location_id: fromLocationId,
          pageSize: 1000
        })
        if (active && response.success) {
          setAvailableItems(response.data.records)
        }
      } catch (err) {
        console.error(err)
        toast.error('Failed to load stock levels for origin location')
      } finally {
        if (active) setIsLoadingItems(false)
      }
    }

    void fetchSourceStock()
    // Reset selected items since location changed
    setSelectedItems([])
    setVariantSearchQuery('')
    setShowSuggestions(false)

    return () => {
      active = false
    }
  }, [fromLocationId])

  const handleAddItem = (variantId: string): void => {
    if (variantId === 'none') return

    const stockItem = availableItems.find((item) => item.variant_id === variantId)
    if (!stockItem) return

    // Check if already added
    if (selectedItems.some((item) => item.variant_id === variantId)) {
      toast.warning('This item is already added to the transfer list.')
      return
    }

    setSelectedItems((prev) => [
      ...prev,
      {
        variant_id: stockItem.variant_id,
        product_name: stockItem.product_name,
        sku: stockItem.sku,
        attribute_summary: stockItem.attribute_summary,
        quantity: 1,
        available_qty: stockItem.quantity_on_hand
      }
    ])
  }

  const handleQuantityChange = (variantId: string, value: string): void => {
    const qty = parseInt(value, 10)
    if (isNaN(qty) || qty < 1) return

    setSelectedItems((prev) =>
      prev.map((item) => (item.variant_id === variantId ? { ...item, quantity: qty } : item))
    )
  }

  const handleRemoveItem = (variantId: string): void => {
    setSelectedItems((prev) => prev.filter((item) => item.variant_id !== variantId))
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    if (!fromLocationId) {
      toast.error('Please select an origin location.')
      return
    }
    if (!toLocationId) {
      toast.error('Please select a destination location.')
      return
    }
    if (fromLocationId === toLocationId) {
      toast.error('Origin and destination locations must be different.')
      return
    }
    if (selectedItems.length === 0) {
      toast.error('Please add at least one item to transfer.')
      return
    }

    const payload = {
      from_location_id: fromLocationId,
      to_location_id: toLocationId,
      items: selectedItems.map((item) => ({
        variant_id: item.variant_id,
        quantity: item.quantity
      }))
    }

    const response = await store(payload)
    if (response.success) {
      toast.success('Stock transfer order created successfully.')
      onCreated()
      onOpenChange(false)
    } else {
      toast.error(response.error || 'Failed to create transfer.')
    }
  }

  // Filter out locations that are same as fromLocation
  const destinationLocations = locations.filter((loc) => loc.id !== fromLocationId)

  // Filter out items already selected
  const unselectedStockItems = availableItems.filter(
    (item) => !selectedItems.some((si) => si.variant_id === item.variant_id)
  )

  const filteredItems = React.useMemo(() => {
    const query = variantSearchQuery.toLowerCase().trim()
    if (!query) return unselectedStockItems

    return unselectedStockItems.filter((item) => {
      const matchName = item.product_name?.toLowerCase().includes(query)
      const matchSku = item.sku?.toLowerCase().includes(query)
      const matchAttr = item.attribute_summary?.toLowerCase().includes(query)
      return matchName || matchSku || matchAttr
    })
  }, [variantSearchQuery, unselectedStockItems])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle>Create Stock Transfer</DialogTitle>
          <DialogDescription>
            Initiate a stock movement order between locations. Transfers will stay in "Pending" status until shipped.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 space-y-6" noValidate>
          {/* Location Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="from-loc-select" className="text-xs font-semibold text-muted-foreground uppercase">
                Origin Location (From)
              </label>
              <Select value={fromLocationId} onValueChange={setFromLocationId} disabled={isLoading}>
                <SelectTrigger id="from-loc-select" className="w-full">
                  <SelectValue placeholder="Select origin location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name} {loc.is_warehouse ? '(Warehouse)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="to-loc-select" className="text-xs font-semibold text-muted-foreground uppercase">
                Destination Location (To)
              </label>
              <Select
                value={toLocationId}
                onValueChange={setToLocationId}
                disabled={isLoading || !fromLocationId}
              >
                <SelectTrigger id="to-loc-select" className="w-full">
                  <SelectValue placeholder={fromLocationId ? "Select destination location" : "Select origin first"} />
                </SelectTrigger>
                <SelectContent>
                  {destinationLocations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name} {loc.is_warehouse ? '(Warehouse)' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Add Product Area */}
          <div className="space-y-3 bg-muted/40 p-4 rounded-lg border relative" ref={suggestionsRef}>
            <div className="flex flex-col gap-1.5 relative">
              <label htmlFor="variant-search" className="text-xs font-semibold text-muted-foreground uppercase">
                Add Item to Transfer
              </label>
              <div className="relative">
                <Input
                  id="variant-search"
                  type="text"
                  className="w-full bg-card pr-8"
                  placeholder={
                    !fromLocationId
                      ? "Select origin location first..."
                      : isLoadingItems
                      ? "Loading available stock..."
                      : "Type SKU or product name to search..."
                  }
                  value={variantSearchQuery}
                  onChange={(e) => {
                    setVariantSearchQuery(e.target.value)
                    setShowSuggestions(true)
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  disabled={isLoading || isLoadingItems || !fromLocationId}
                />
                {variantSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setVariantSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs cursor-pointer bg-transparent border-none"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Suggestions List Dropdown */}
              {showSuggestions && !isLoadingItems && fromLocationId && (
                <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-card border rounded-md shadow-lg z-50 p-1">
                  {filteredItems.length > 0 ? (
                    <Table>
                      <TableBody>
                        {filteredItems.map((item) => (
                          <TableRow
                            key={item.variant_id}
                            className="hover:bg-muted/80 cursor-pointer transition-colors"
                            onClick={() => {
                              handleAddItem(item.variant_id)
                              setVariantSearchQuery('')
                              setShowSuggestions(false)
                            }}
                          >
                            <TableCell className="py-2">
                              <div className="flex flex-col">
                                <span className="font-semibold text-xs text-foreground">{item.product_name}</span>
                                {item.attribute_summary && (
                                  <span className="text-[10px] text-muted-foreground">{item.attribute_summary}</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="font-roboto text-xs py-2">{item.sku}</TableCell>
                            <TableCell className="text-right py-2 text-xs font-semibold tabular-nums text-foreground">
                              {item.quantity_on_hand}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="py-4 text-center text-xs text-muted-foreground">
                      No matching items found at this location
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>


          {/* Selected Items Table / Empty State */}
          <DataTable
            columns={selectedItemsColumns}
            data={selectedItems}
            emptyContent={
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <ClipboardList className="size-8 text-muted-foreground/60 mb-2" />
                <p className="text-sm font-medium">No items selected</p>
                <p className="text-xs text-muted-foreground max-w-xs mt-1">
                  Search and add product variants above to build your stock transfer list.
                </p>
              </div>
            }
          />



          {/* Footer Controls */}
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="ghost"
              disabled={isLoading}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || selectedItems.length === 0}>
              {isLoading ? 'Creating...' : 'Create Transfer Order'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
