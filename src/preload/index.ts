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
import {
  LOCATION_IPC_CHANNELS,
  type LocationIndexPayload,
  type LocationShowPayload,
  type StoreLocationPayload,
  type UpdateLocationPayload
} from '@shared/location/types'
import {
  STOCK_IPC_CHANNELS,
  type GetStockLevelsPayload,
  type AdjustStockPayload,
  type UpdateReorderLevelPayload
} from '@shared/stock/types'
import {
  ADJUSTMENT_IPC_CHANNELS,
  type AdjustmentIndexPayload
} from '@shared/adjustment/types'
import {
  TRANSFER_IPC_CHANNELS,
  type TransferIndexPayload,
  type StoreTransferPayload,
  type UpdateTransferStatusPayload
} from '@shared/transfer/types'
import {
  SUPPLIER_IPC_CHANNELS,
  type SupplierIndexPayload,
  type SupplierShowPayload,
  type StoreSupplierPayload,
  type UpdateSupplierPayload
} from '@shared/supplier/types'
import {
  PURCHASE_ORDER_IPC_CHANNELS,
  type PurchaseOrderIndexPayload,
  type PurchaseOrderShowPayload,
  type StorePurchaseOrderPayload,
  type UpdatePurchaseOrderStatusPayload,
  type ReceivePurchaseOrderItemsPayload
} from '@shared/purchase-order/types'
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
  },
  location: {
    index: (payload?: LocationIndexPayload) =>
      ipcRenderer.invoke(LOCATION_IPC_CHANNELS.INDEX, payload),
    show: (payload: LocationShowPayload) => ipcRenderer.invoke(LOCATION_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreLocationPayload) =>
      ipcRenderer.invoke(LOCATION_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateLocationPayload) =>
      ipcRenderer.invoke(LOCATION_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: LocationShowPayload) =>
      ipcRenderer.invoke(LOCATION_IPC_CHANNELS.DELETE, payload)
  },
  stock: {
    getLevels: (payload: GetStockLevelsPayload) =>
      ipcRenderer.invoke(STOCK_IPC_CHANNELS.GET_LEVELS, payload),
    adjust: (payload: AdjustStockPayload) =>
      ipcRenderer.invoke(STOCK_IPC_CHANNELS.ADJUST, payload),
    updateReorderLevel: (payload: UpdateReorderLevelPayload) =>
      ipcRenderer.invoke(STOCK_IPC_CHANNELS.UPDATE_REORDER_LEVEL, payload)
  },
  adjustment: {
    index: (payload: AdjustmentIndexPayload) =>
      ipcRenderer.invoke(ADJUSTMENT_IPC_CHANNELS.INDEX, payload)
  },
  transfer: {
    index: (payload: TransferIndexPayload) =>
      ipcRenderer.invoke(TRANSFER_IPC_CHANNELS.INDEX, payload),
    show: (payload: { id: string }) =>
      ipcRenderer.invoke(TRANSFER_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreTransferPayload) =>
      ipcRenderer.invoke(TRANSFER_IPC_CHANNELS.STORE, payload),
    updateStatus: (payload: UpdateTransferStatusPayload) =>
      ipcRenderer.invoke(TRANSFER_IPC_CHANNELS.UPDATE_STATUS, payload)
  },
  supplier: {
    index: (payload: SupplierIndexPayload) =>
      ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.INDEX, payload),
    show: (payload: SupplierShowPayload) =>
      ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.SHOW, payload),
    store: (payload: StoreSupplierPayload) =>
      ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.STORE, payload),
    update: (payload: UpdateSupplierPayload) =>
      ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.UPDATE, payload),
    delete: (payload: SupplierShowPayload) =>
      ipcRenderer.invoke(SUPPLIER_IPC_CHANNELS.DELETE, payload)
  },
  purchaseOrder: {
    index: (payload: PurchaseOrderIndexPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.INDEX, payload),
    show: (payload: PurchaseOrderShowPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.SHOW, payload),
    store: (payload: StorePurchaseOrderPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.STORE, payload),
    updateStatus: (payload: UpdatePurchaseOrderStatusPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.UPDATE_STATUS, payload),
    receiveItems: (payload: ReceivePurchaseOrderItemsPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.RECEIVE_ITEMS, payload),
    delete: (payload: PurchaseOrderShowPayload) =>
      ipcRenderer.invoke(PURCHASE_ORDER_IPC_CHANNELS.DELETE, payload)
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
