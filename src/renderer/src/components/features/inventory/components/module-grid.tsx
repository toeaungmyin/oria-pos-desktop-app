import { InventoryNavCard } from './nav-card'
import {
  INVENTORY_MODULES,
  INVENTORY_MODULE_CATEGORIES,
  type InventoryModuleCategory
} from '../modules'

type InventoryModuleGridProps = {
  category: InventoryModuleCategory
}

function InventoryModuleGrid({ category }: InventoryModuleGridProps): React.ReactNode {
  const meta = INVENTORY_MODULE_CATEGORIES[category]
  const modules = INVENTORY_MODULES.filter((module) => module.category === category)

  if (modules.length === 0) {
    return null
  }

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-subtitle text-foreground">{meta.label}</h2>
        <p className="text-body text-muted-foreground">{meta.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {modules.map((module) => (
          <InventoryNavCard key={module.id} module={module} />
        ))}
      </div>
    </section>
  )
}

export { InventoryModuleGrid }
