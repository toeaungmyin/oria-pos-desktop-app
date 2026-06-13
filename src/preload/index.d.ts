import { ElectronAPI } from '@electron-toolkit/preload'

import type { PreloadApi } from '@shared/preload/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: PreloadApi
  }
}

export {}
