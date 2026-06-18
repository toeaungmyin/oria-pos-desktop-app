import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

import {
  AUTH_IPC_CHANNELS,
  type LoginPayload,
  type SessionTokenPayload,
  type VerifyMfaLoginPayload,
  type ChangePasswordPayload,
  type EnableMfaPayload,
  type DisableMfaPayload
} from '@shared/auth/types'
import {
  PERMISSION_IPC_CHANNELS,
  type PermissionShowPayload,
  type StorePermissionPayload,
  type UpdatePermissionPayload
} from '@shared/permission/types'
import {
  ROLE_IPC_CHANNELS,
  type RoleShowPayload,
  type StoreRolePayload,
  type UpdateRolePayload
} from '@shared/role/types'
import {
  USER_IPC_CHANNELS,
  type CheckUsernamePayload,
  type StoreUserPayload,
  type UpdateUserPayload,
  type UserIndexPayload,
  type UserShowPayload
} from '@shared/user/types'
import {
  CATEGORY_IPC_CHANNELS,
  type CategoryIndexPayload,
  type CategoryShowPayload,
  type StoreCategoryPayload,
  type UpdateCategoryPayload
} from '@shared/category/types'
import {
  PRODUCT_IPC_CHANNELS,
  type ProductIndexPayload,
  type ProductShowPayload,
  type StoreProductPayload,
  type UpdateProductPayload
} from '@shared/product/types'
import {
  SETTINGS_IPC_CHANNELS,
  type UpdateSettingsPayload
} from '@shared/settings/types'
import type { PreloadApi } from '@shared/preload/types'

const api: PreloadApi = {
  auth: {
    login: (payload: LoginPayload) => ipcRenderer.invoke(AUTH_IPC_CHANNELS.LOGIN, payload),
    logout: (payload: SessionTokenPayload) => ipcRenderer.invoke(AUTH_IPC_CHANNELS.LOGOUT, payload),
    me: (payload: SessionTokenPayload) => ipcRenderer.invoke(AUTH_IPC_CHANNELS.ME, payload),
    verifyMfaLogin: (payload: VerifyMfaLoginPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.VERIFY_MFA_LOGIN, payload),
    changePassword: (payload: ChangePasswordPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.CHANGE_PASSWORD, payload),
    generateMfaSecret: (payload: SessionTokenPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.GENERATE_MFA_SECRET, payload),
    enableMfa: (payload: EnableMfaPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.ENABLE_MFA, payload),
    disableMfa: (payload: DisableMfaPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.DISABLE_MFA, payload)
  },
  user: {
    index: (payload?: UserIndexPayload) => ipcRenderer.invoke(USER_IPC_CHANNELS.INDEX, payload),
    show: (payload: UserShowPayload) => ipcRenderer.invoke(USER_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreUserPayload) => ipcRenderer.invoke(USER_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateUserPayload) => ipcRenderer.invoke(USER_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: UserShowPayload) => ipcRenderer.invoke(USER_IPC_CHANNELS.DELETE, payload),
    checkUsername: (payload: CheckUsernamePayload) =>
      ipcRenderer.invoke(USER_IPC_CHANNELS.CHECK_USERNAME, payload)
  },
  role: {
    index: () => ipcRenderer.invoke(ROLE_IPC_CHANNELS.INDEX),
    show: (payload: RoleShowPayload) => ipcRenderer.invoke(ROLE_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreRolePayload) => ipcRenderer.invoke(ROLE_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateRolePayload) => ipcRenderer.invoke(ROLE_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: RoleShowPayload) => ipcRenderer.invoke(ROLE_IPC_CHANNELS.DELETE, payload)
  },
  permission: {
    index: () => ipcRenderer.invoke(PERMISSION_IPC_CHANNELS.INDEX),
    show: (payload: PermissionShowPayload) =>
      ipcRenderer.invoke(PERMISSION_IPC_CHANNELS.SHOW, payload),
    store: (payload: StorePermissionPayload) =>
      ipcRenderer.invoke(PERMISSION_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdatePermissionPayload) =>
      ipcRenderer.invoke(PERMISSION_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: PermissionShowPayload) =>
      ipcRenderer.invoke(PERMISSION_IPC_CHANNELS.DELETE, payload)
  },
  category: {
    index: (payload?: CategoryIndexPayload) =>
      ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.INDEX, payload),
    show: (payload: CategoryShowPayload) => ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreCategoryPayload) =>
      ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateCategoryPayload) =>
      ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: CategoryShowPayload) =>
      ipcRenderer.invoke(CATEGORY_IPC_CHANNELS.DELETE, payload)
  },
  product: {
    index: (payload?: ProductIndexPayload) =>
      ipcRenderer.invoke(PRODUCT_IPC_CHANNELS.INDEX, payload),
    show: (payload: ProductShowPayload) => ipcRenderer.invoke(PRODUCT_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreProductPayload) =>
      ipcRenderer.invoke(PRODUCT_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateProductPayload) =>
      ipcRenderer.invoke(PRODUCT_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: ProductShowPayload) =>
      ipcRenderer.invoke(PRODUCT_IPC_CHANNELS.DELETE, payload)
  },
  settings: {
    get: () => ipcRenderer.invoke(SETTINGS_IPC_CHANNELS.GET),
    update: (payload: UpdateSettingsPayload) =>
      ipcRenderer.invoke(SETTINGS_IPC_CHANNELS.UPDATE, payload)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-expect-error define in dts
  window.electron = electronAPI
  // @ts-expect-error define in dts
  window.api = api
}
