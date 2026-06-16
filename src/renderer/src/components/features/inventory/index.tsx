import { PageHeader } from '@renderer/components/features/design/page-header'

import { InventoryModuleGrid } from './components/module-grid'
import { INVENTORY_MODULE_CATEGORY_ORDER } from './modules'

/** Inventory hub — grid navigation dashboard for catalog, operations, procurement, and configurations. */
function InventoryWorkspace(): React.ReactNode {
  return (
    <div className="space-y-8 sm:space-y-10">
      <PageHeader
        title="Inventory"
        description="Configure store products, manage stock levels, trace movements, track suppliers, and manage purchase orders."
      />

      <div className="space-y-8 sm:space-y-10">
        {INVENTORY_MODULE_CATEGORY_ORDER.map((category) => (
          <InventoryModuleGrid key={category} category={category} />
        ))}
      </div>
    </div>
  )
}

export default InventoryWorkspace
export { InventoryWorkspace }
