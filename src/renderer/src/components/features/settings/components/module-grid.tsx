import { SettingNavCard } from './nav-card'
import {
  SETTING_MODULES,
  SETTING_MODULE_CATEGORIES,
  type SettingModuleCategory
} from '../modules'

type SettingModuleGridProps = {
  category: SettingModuleCategory
}

function SettingModuleGrid({ category }: SettingModuleGridProps): React.ReactNode {
  const meta = SETTING_MODULE_CATEGORIES[category]
  const modules = SETTING_MODULES.filter((module) => module.category === category)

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
          <SettingNavCard key={module.id} module={module} />
        ))}
      </div>
    </section>
  )
}

export { SettingModuleGrid }
