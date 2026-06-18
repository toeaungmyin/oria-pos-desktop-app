import * as React from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Bell,
  Boxes,
  CheckCircle2,
  CreditCard,
  Download,
  Filter,
  Info,
  LayoutDashboard,
  LoaderCircle,
  Mail,
  Moon,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Receipt,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Sun,
  Trash2,
  TriangleAlert,
  UserPlus,
  Users
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AppShell } from '@renderer/components/features/design/app-shell'
import { type SidebarNavItem } from '@renderer/components/features/design/sidebar-nav'
import { PageHeader } from '@renderer/components/features/design/page-header'
import { StatCard } from '@renderer/components/features/design/stat-card'
import { StatusIndicator } from '@renderer/components/features/design/status-indicator'
import { EmptyState } from '@renderer/components/features/design/empty-state'
import { ProductCard } from '@renderer/components/features/design/product-card'
import { OrderSummary, type OrderLine } from '@renderer/components/features/design/order-summary'
import { useFormatCurrency } from '@/lib/currency'

export const Route = createFileRoute('/design')({
  component: DesignShowcase
})

/* -------------------------------------------------------------------------- */
/* Sample POS data                                                            */
/* -------------------------------------------------------------------------- */

const NAV_ITEMS: SidebarNavItem[] = [
  { key: 'register', label: 'Register', icon: ShoppingCart },
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Package, badge: 248 },
  { key: 'orders', label: 'Orders', icon: Receipt, badge: 12 },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'reports', label: 'Reports', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings }
]

const PRODUCTS = [
  { id: 'p1', name: 'Flat white', category: 'Hot coffee', price: 4.5, stock: 40 },
  { id: 'p2', name: 'Iced caramel latte', category: 'Cold coffee', price: 5.25, stock: 3 },
  { id: 'p3', name: 'Blueberry muffin', category: 'Bakery', price: 3.75, stock: 0 },
  { id: 'p4', name: 'Avocado toast', category: 'Kitchen', price: 8.9, stock: 18 },
  { id: 'p5', name: 'Cold brew 16oz', category: 'Cold coffee', price: 4.95, stock: 22 },
  { id: 'p6', name: 'Croissant', category: 'Bakery', price: 3.2, stock: 6 }
]

const TRANSACTIONS = [
  { id: '#1042', customer: 'Walk-in', items: 3, total: 18.4, method: 'Card', status: 'paid' },
  { id: '#1041', customer: 'Sarah Lin', items: 1, total: 4.5, method: 'Cash', status: 'paid' },
  { id: '#1040', customer: 'Walk-in', items: 5, total: 32.1, method: 'Card', status: 'refunded' },
  { id: '#1039', customer: 'M. Okafor', items: 2, total: 9.7, method: 'Wallet', status: 'pending' }
]

const STAFF = [
  {
    id: 's1',
    name: 'Amara Chen',
    email: 'amara@store.app',
    role: 'Manager',
    initials: 'AC',
    status: 'online' as const
  },
  {
    id: 's2',
    name: 'Diego Santos',
    email: 'diego@store.app',
    role: 'Cashier',
    initials: 'DS',
    status: 'online' as const
  },
  {
    id: 's3',
    name: 'Priya Nair',
    email: 'priya@store.app',
    role: 'Barista',
    initials: 'PN',
    status: 'warning' as const
  },
  {
    id: 's4',
    name: 'Tom Becker',
    email: 'tom@store.app',
    role: 'Cashier',
    initials: 'TB',
    status: 'neutral' as const
  }
]

const SECTIONS = [
  { id: 'colors', label: 'Theme colors' },
  { id: 'typography', label: 'Typography' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'forms', label: 'Form controls' },
  { id: 'cards', label: 'Cards & stats' },
  { id: 'tables', label: 'Tables' },
  { id: 'dialogs', label: 'Dialogs' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'status', label: 'Status & badges' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'states', label: 'Empty & loading' },
  { id: 'commerce', label: 'Commerce / POS' },
  { id: 'staff', label: 'Staff management' }
]

/* -------------------------------------------------------------------------- */
/* Theme toggle                                                               */
/* -------------------------------------------------------------------------- */

function useThemeToggle(): { isDark: boolean; toggle: () => void } {
  const [isDark, setIsDark] = React.useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )

  const toggle = React.useCallback(() => {
    setIsDark((prev) => {
      const next = !prev
      document.documentElement.classList.toggle('dark', next)
      return next
    })
  }, [])

  return { isDark, toggle }
}

/* -------------------------------------------------------------------------- */
/* Layout helpers                                                             */
/* -------------------------------------------------------------------------- */

function Section({
  id,
  title,
  description,
  children
}: {
  id: string
  title: string
  description?: string
  children: React.ReactNode
}): React.ReactNode {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div className="space-y-1">
        <h2 className="text-subtitle text-foreground">{title}</h2>
        {description ? <p className="text-body text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

function Panel({
  className,
  children
}: {
  className?: string
  children: React.ReactNode
}): React.ReactNode {
  return (
    <div className={cn('rounded-lg border border-border bg-card p-5', className)}>{children}</div>
  )
}

/* -------------------------------------------------------------------------- */
/* Sections                                                                   */
/* -------------------------------------------------------------------------- */

function ColorsSection(): React.ReactNode {
  const swatches = [
    { name: 'Primary', className: 'bg-primary', fg: 'text-primary-foreground' },
    { name: 'Secondary', className: 'bg-secondary', fg: 'text-secondary-foreground' },
    { name: 'Accent', className: 'bg-accent', fg: 'text-accent-foreground' },
    { name: 'Muted', className: 'bg-muted', fg: 'text-muted-foreground' },
    { name: 'Card', className: 'bg-card border border-border', fg: 'text-card-foreground' },
    { name: 'Success', className: 'bg-success', fg: 'text-success-foreground' },
    { name: 'Warning', className: 'bg-warning', fg: 'text-warning-foreground' },
    { name: 'Error', className: 'bg-destructive', fg: 'text-destructive-foreground' },
    { name: 'Info', className: 'bg-info', fg: 'text-info-foreground' }
  ]
  return (
    <Section
      id="colors"
      title="Theme colors"
      description="Windows 11 desaturated neutrals with a single accent. All values are driven by CSS variables — never hardcode colors in components."
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {swatches.map((s) => (
          <div key={s.name} className="overflow-hidden rounded-lg border border-border">
            <div className={cn('flex h-16 items-end p-2', s.className)}>
              <span className={cn('text-caption font-medium', s.fg)}>Aa</span>
            </div>
            <div className="bg-card px-3 py-2">
              <p className="text-caption font-medium text-foreground">{s.name}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

function TypographySection(): React.ReactNode {
  const scale = [
    { cls: 'text-display', label: 'Display · 68/92 · SemiBold', sample: 'Point of sale' },
    { cls: 'text-title', label: 'Title · 28/36 · SemiBold', sample: 'Daily summary' },
    { cls: 'text-subtitle', label: 'Subtitle · 20/28 · SemiBold', sample: 'Current order' },
    { cls: 'text-body-strong', label: 'Body strong · 14/20 · SemiBold', sample: 'Flat white' },
    { cls: 'text-body', label: 'Body · 14/20 · Regular', sample: 'Add to the current order' },
    { cls: 'text-caption', label: 'Caption · 12/16 · Regular', sample: 'SKU 0042 · In stock' }
  ]
  return (
    <Section
      id="typography"
      title="Typography scale"
      description="Segoe UI Variable on Windows, Inter elsewhere. Sentence casing throughout."
    >
      <Panel className="space-y-5">
        {scale.map((t) => (
          <div
            key={t.cls}
            className="flex flex-col gap-1 border-b border-border pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <span className={cn(t.cls, 'text-foreground')}>{t.sample}</span>
            <span className="shrink-0 text-caption text-muted-foreground">{t.label}</span>
          </div>
        ))}
      </Panel>
    </Section>
  )
}

function ButtonsSection(): React.ReactNode {
  return (
    <Section
      id="buttons"
      title="Buttons"
      description="Accent primary for the main commit action; subtle styles for everything else."
    >
      <Panel className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Charge order</Button>
          <Button variant="secondary">Hold</Button>
          <Button variant="outline">Add discount</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="destructive">Void</Button>
          <Button variant="link">View receipt</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Add">
            <Plus />
          </Button>
          <Button size="icon-sm" variant="outline" aria-label="Filter">
            <Filter />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <CreditCard /> Take payment
          </Button>
          <Button variant="outline">
            <Download /> Export
          </Button>
          <Button disabled>
            <LoaderCircle className="animate-spin" /> Processing
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </div>
      </Panel>
    </Section>
  )
}

function FormsSection(): React.ReactNode {
  return (
    <Section
      id="forms"
      title="Form controls"
      description="Inputs, selects, and toggles share the 4px control radius and accent focus ring."
    >
      <Panel className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sku">Product name</Label>
            <Input id="sku" placeholder="e.g. Flat white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Price (invalid example)</Label>
            <Input id="price" defaultValue="-2.00" aria-invalid />
            <p className="text-caption text-destructive">Price must be greater than zero.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="search">With leading icon</Label>
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="search" className="pl-9" placeholder="Search products" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Order note</Label>
            <Textarea id="note" placeholder="Add a note for the kitchen" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="disabled">Disabled</Label>
            <Input id="disabled" placeholder="Not editable" disabled />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select defaultValue="hot">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Beverages</SelectLabel>
                  <SelectItem value="hot">Hot coffee</SelectItem>
                  <SelectItem value="cold">Cold coffee</SelectItem>
                  <SelectItem value="tea">Tea</SelectItem>
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>Food</SelectLabel>
                  <SelectItem value="bakery">Bakery</SelectItem>
                  <SelectItem value="kitchen">Kitchen</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Receipt options</Label>
            <div className="flex items-center gap-2">
              <Checkbox id="c1" defaultChecked />
              <Label htmlFor="c1" className="font-normal">
                Print receipt
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="c2" />
              <Label htmlFor="c2" className="font-normal">
                Email receipt
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="c3" disabled />
              <Label htmlFor="c3" className="font-normal">
                Send SMS (unavailable)
              </Label>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="s1" className="font-normal">
                Apply loyalty discount
              </Label>
              <Switch id="s1" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="s2" className="font-normal">
                Tax exempt
              </Label>
              <Switch id="s2" />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Payment method</Label>
            <RadioGroup defaultValue="card">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="card" id="r-card" />
                <Label htmlFor="r-card" className="font-normal">
                  Card
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="cash" id="r-cash" />
                <Label htmlFor="r-cash" className="font-normal">
                  Cash
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="wallet" id="r-wallet" />
                <Label htmlFor="r-wallet" className="font-normal">
                  Mobile wallet
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      </Panel>
    </Section>
  )
}

function CardsSection(): React.ReactNode {
  const format = useFormatCurrency()
  return (
    <Section
      id="cards"
      title="Cards & stats"
      description="Rest-layer surfaces using a micro-border plus soft shadow for depth."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Today's sales"
          value={format(3248.5)}
          icon={BarChart3}
          trend={{ value: '12.4%', direction: 'up' }}
          hint="vs yesterday"
        />
        <StatCard
          label="Orders"
          value="142"
          icon={Receipt}
          trend={{ value: '3.1%', direction: 'up' }}
          hint="vs yesterday"
        />
        <StatCard
          label="Avg. order value"
          value={format(22.88)}
          icon={ShoppingCart}
          trend={{ value: '1.8%', direction: 'down' }}
          hint="vs yesterday"
        />
        <StatCard label="Low stock items" value="7" icon={Boxes} hint="Needs restock" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Register status</CardTitle>
            <CardDescription>Front counter · Drawer #2</CardDescription>
            <CardAction>
              <Badge variant="outline" className="border-success/40 bg-success/10 text-success">
                Open
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Opening float</span>
              <span className="tabular-nums">{format(200)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cash sales</span>
              <span className="tabular-nums">{format(612.4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expected drawer</span>
              <span className="font-medium tabular-nums">{format(812.4)}</span>
            </div>
          </CardContent>
          <CardFooter className="gap-2 border-t">
            <Button variant="outline" size="sm">
              Cash drop
            </Button>
            <Button size="sm">Close register</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Restock alert</CardTitle>
            <CardDescription>Items below threshold</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { name: 'Iced caramel latte', left: 3, total: 50 },
              { name: 'Croissant', left: 6, total: 40 },
              { name: 'Oat milk', left: 2, total: 24 }
            ].map((i) => (
              <div key={i.name} className="space-y-1">
                <div className="flex justify-between">
                  <span>{i.name}</span>
                  <span className="text-muted-foreground tabular-nums">{i.left} left</span>
                </div>
                <Progress value={(i.left / i.total) * 100} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </Section>
  )
}

function statusBadge(status: string): React.ReactNode {
  const map: Record<string, { cls: string; label: string }> = {
    paid: { cls: 'border-success/40 bg-success/10 text-success', label: 'Paid' },
    pending: { cls: 'border-warning/40 bg-warning/10 text-warning', label: 'Pending' },
    refunded: { cls: 'border-destructive/40 bg-destructive/10 text-destructive', label: 'Refunded' }
  }
  const entry = map[status] ?? { cls: '', label: status }
  return (
    <Badge variant="outline" className={entry.cls}>
      {entry.label}
    </Badge>
  )
}

function TablesSection(): React.ReactNode {
  const format = useFormatCurrency()
  return (
    <Section
      id="tables"
      title="Tables"
      description="Recent transactions with sentence-case headers and quiet row hover."
    >
      <Panel className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="text-right">Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {TRANSACTIONS.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.id}</TableCell>
                <TableCell>{t.customer}</TableCell>
                <TableCell className="text-right tabular-nums">{t.items}</TableCell>
                <TableCell className="text-right tabular-nums">{format(t.total)}</TableCell>
                <TableCell>{t.method}</TableCell>
                <TableCell>{statusBadge(t.status)}</TableCell>
                <TableCell>
                  <Button size="icon-sm" variant="ghost" aria-label="More">
                    <MoreHorizontal />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </Section>
  )
}

function DialogsSection(): React.ReactNode {
  return (
    <Section
      id="dialogs"
      title="Dialogs"
      description="Elevated overlays at the dialog elevation tier with a dimmed backdrop."
    >
      <Panel className="flex flex-wrap gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Add product</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add product</DialogTitle>
              <DialogDescription>
                Create a new item for the catalog. It will be available at the register immediately.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="d-name">Name</Label>
                <Input id="d-name" placeholder="e.g. Cold brew 16oz" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="d-price">Price</Label>
                  <Input id="d-price" placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hot">Hot coffee</SelectItem>
                      <SelectItem value="cold">Cold coffee</SelectItem>
                      <SelectItem value="bakery">Bakery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Save product</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive">Void order</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Void this order?</DialogTitle>
              <DialogDescription>
                Order #1042 will be cancelled and the items returned to stock. This cannot be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Keep order</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="destructive">Void order</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Help">
              <Info />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Tooltips use the flyout elevation tier</TooltipContent>
        </Tooltip>
      </Panel>
    </Section>
  )
}

function NavigationSection({
  isDark,
  toggle
}: {
  isDark: boolean
  toggle: () => void
}): React.ReactNode {
  const [active, setActive] = React.useState('register')
  return (
    <Section
      id="navigation"
      title="Navigation patterns"
      description="App shell with a Mica Alt sidebar and Mica content pane, plus tab navigation."
    >
      <div className="h-[30rem] overflow-hidden">
        <AppShell
          navItems={NAV_ITEMS}
          activeKey={active}
          onSelect={setActive}
          user={{ name: 'Amara Chen', role: 'Store manager', initials: 'AC' }}
          brand={
            <>
              <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Store className="size-4" />
              </span>
              <span className="text-body-strong text-sidebar-foreground">Northwind POS</span>
            </>
          }
          topbar={
            <>
              <div className="relative max-w-xs flex-1">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search or scan" />
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
                  {isDark ? <Sun /> : <Moon />}
                </Button>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <Bell />
                </Button>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary/15 text-primary">AC</AvatarFallback>
                </Avatar>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            <PageHeader title="Register" description="Tap a tab to switch workspace views." />
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All items</TabsTrigger>
                <TabsTrigger value="popular">Popular</TabsTrigger>
                <TabsTrigger value="bakery">Bakery</TabsTrigger>
              </TabsList>
              <TabsContent value="all">
                <p className="text-body text-muted-foreground">
                  Active section: <span className="text-foreground">{active}</span>. The selected
                  sidebar item drives the workspace shown here.
                </p>
              </TabsContent>
              <TabsContent value="popular">
                <p className="text-body text-muted-foreground">Popular items would render here.</p>
              </TabsContent>
              <TabsContent value="bakery">
                <p className="text-body text-muted-foreground">Bakery items would render here.</p>
              </TabsContent>
            </Tabs>
          </div>
        </AppShell>
      </div>
    </Section>
  )
}

function StatusSection(): React.ReactNode {
  return (
    <Section
      id="status"
      title="Status & badges"
      description="Color is reserved for status — desaturated surfaces everywhere else."
    >
      <Panel className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="outline" className="border-success/40 bg-success/10 text-success">
            Paid
          </Badge>
          <Badge variant="outline" className="border-warning/40 bg-warning/10 text-warning">
            Pending
          </Badge>
          <Badge variant="destructive">Refunded</Badge>
          <Badge variant="outline" className="border-info/40 bg-info/10 text-info">
            New
          </Badge>
        </div>
        <Separator />
        <div className="flex flex-wrap gap-6">
          <StatusIndicator status="online" label="Register online" pulse />
          <StatusIndicator status="success" label="Synced" />
          <StatusIndicator status="warning" label="Sync pending" />
          <StatusIndicator status="error" label="Printer offline" />
          <StatusIndicator status="info" label="Update available" />
          <StatusIndicator status="neutral" label="Idle" />
        </div>
      </Panel>
    </Section>
  )
}

function AlertsSection(): React.ReactNode {
  const format = useFormatCurrency()
  return (
    <Section
      id="alerts"
      title="Alerts"
      description="Inline messaging with tinted semantic surfaces."
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Alert variant="info">
          <Info />
          <AlertTitle>Shift starts in 15 minutes</AlertTitle>
          <AlertDescription>
            Open the register and count the opening float before your first sale.
          </AlertDescription>
        </Alert>
        <Alert variant="success">
          <CheckCircle2 />
          <AlertTitle>Payment received</AlertTitle>
          <AlertDescription>Order #1042 was charged {format(18.4)} to card.</AlertDescription>
        </Alert>
        <Alert variant="warning">
          <TriangleAlert />
          <AlertTitle>Low stock</AlertTitle>
          <AlertDescription>3 products are below their restock threshold.</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Card reader disconnected</AlertTitle>
          <AlertDescription>Reconnect the reader or switch to cash to continue.</AlertDescription>
        </Alert>
      </div>
    </Section>
  )
}

function StatesSection(): React.ReactNode {
  return (
    <Section
      id="states"
      title="Empty & loading states"
      description="Clear recovery paths and skeletons that match final layout."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState
          icon={ShoppingCart}
          title="No items in this order"
          description="Search for a product or scan a barcode to start a new sale."
          action={
            <Button size="sm">
              <Plus /> Add item
            </Button>
          }
        />
        <Panel className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <Skeleton className="h-24 w-full rounded-md" />
          <div className="flex items-center gap-2">
            <LoaderCircle className="size-4 animate-spin text-primary" />
            <span className="text-body text-muted-foreground">Loading transactions…</span>
          </div>
        </Panel>
      </div>
    </Section>
  )
}

function CommerceSection(): React.ReactNode {
  const [lines, setLines] = React.useState<OrderLine[]>([
    { id: 'p1', name: 'Flat white', unitPrice: 4.5, quantity: 2 },
    { id: 'p4', name: 'Avocado toast', unitPrice: 8.9, quantity: 1 }
  ])

  const addProduct = (p: (typeof PRODUCTS)[number]): void => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === p.id)
      if (existing) {
        return prev.map((l) => (l.id === p.id ? { ...l, quantity: l.quantity + 1 } : l))
      }
      return [...prev, { id: p.id, name: p.name, unitPrice: p.price, quantity: 1 }]
    })
  }

  const changeQty = (id: string, delta: number): void => {
    setLines((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, quantity: Math.max(0, l.quantity + delta) } : l))
        .filter((l) => l.quantity > 0)
    )
  }

  const remove = (id: string): void => setLines((prev) => prev.filter((l) => l.id !== id))

  return (
    <Section
      id="commerce"
      title="Commerce / POS"
      description="Product grid and live order summary — the core register workflow."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PRODUCTS.map((p) => (
              <ProductCard
                key={p.id}
                name={p.name}
                category={p.category}
                price={p.price}
                stock={p.stock}
                onAdd={() => addProduct(p)}
              />
            ))}
          </div>
        </div>
        <Card className="h-fit">
          <CardContent>
            {lines.length > 0 ? (
              <OrderSummary
                lines={lines}
                onIncrement={(id) => changeQty(id, 1)}
                onDecrement={(id) => changeQty(id, -1)}
                onRemove={remove}
              />
            ) : (
              <EmptyState
                icon={ShoppingCart}
                title="Empty order"
                description="Add products from the grid to build an order."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </Section>
  )
}

function StaffSection(): React.ReactNode {
  return (
    <Section
      id="staff"
      title="Staff management"
      description="Team roster combining avatars, roles, and live status."
    >
      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
          <CardDescription>{STAFF.length} members</CardDescription>
          <CardAction>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm">
                  <UserPlus /> Add staff
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add staff member</DialogTitle>
                  <DialogDescription>Invite a teammate and assign their role.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                  <div className="space-y-2">
                    <Label htmlFor="st-name">Full name</Label>
                    <Input id="st-name" placeholder="e.g. Jamie Rivera" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="st-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input id="st-email" className="pl-9" placeholder="name@store.app" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select defaultValue="cashier">
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="cashier">Cashier</SelectItem>
                        <SelectItem value="barista">Barista</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="ghost">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>Send invite</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {STAFF.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{member.initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{member.name}</p>
                        <p className="text-caption text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{member.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusIndicator
                      status={member.status}
                      label={
                        member.status === 'online'
                          ? 'Online'
                          : member.status === 'warning'
                            ? 'On break'
                            : 'Offline'
                      }
                    />
                  </TableCell>
                  <TableCell className="pr-6">
                    <div className="flex justify-end gap-1">
                      <Button size="icon-sm" variant="ghost" aria-label="Edit">
                        <Pencil />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Remove"
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Section>
  )
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

function DesignShowcase(): React.ReactNode {
  const { isDark, toggle } = useThemeToggle()

  return (
    <div className="min-h-screen fluent-mica text-foreground">
      <header className="sticky top-0 z-40 border-b border-border fluent-acrylic">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </Button>
          <Separator orientation="vertical" className="hidden h-6 sm:block" />
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-body-strong leading-tight">Fluent 2 design system</p>
            <p className="text-caption text-muted-foreground">POS component reference</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex">
              {isDark ? 'Dark' : 'Light'}
            </Badge>
            <Button variant="outline" size="sm" onClick={toggle}>
              {isDark ? <Sun /> : <Moon />}
              <span className="hidden sm:inline">{isDark ? 'Light mode' : 'Dark mode'}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
        <aside className="hidden w-48 shrink-0 xl:block">
          <nav className="sticky top-20 space-y-0.5">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors duration-150 ease-fluent hover:bg-accent hover:text-foreground"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-12">
          <ColorsSection />
          <TypographySection />
          <ButtonsSection />
          <FormsSection />
          <CardsSection />
          <TablesSection />
          <DialogsSection />
          <NavigationSection isDark={isDark} toggle={toggle} />
          <StatusSection />
          <AlertsSection />
          <StatesSection />
          <CommerceSection />
          <StaffSection />
        </main>
      </div>
    </div>
  )
}
