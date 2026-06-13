import { PageHeader } from '@renderer/components/features/design/page-header'

import { SettingModuleGrid } from './components'
import { SETTING_MODULE_CATEGORY_ORDER } from './modules'

/** Settings hub — grid navigation dashboard for administration and security modules. */
function SettingsWorkspace(): React.ReactNode {
  return (
    <div className="space-y-8 sm:space-y-10">
      <PageHeader
        title="Settings"
        description="Configure store setup, manage users, and review security controls from one place."
      />

      <div className="space-y-8 sm:space-y-10">
        {SETTING_MODULE_CATEGORY_ORDER.map((category) => (
          <SettingModuleGrid key={category} category={category} />
        ))}
      </div>
    </div>
  )
}

export default SettingsWorkspace
