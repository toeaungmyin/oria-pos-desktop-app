import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

import {
  AUTH_IPC_CHANNELS,
  type LoginPayload,
  type SessionTokenPayload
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
  type UserShowPayload
} from '@shared/user/types'
import type { PreloadApi } from '@shared/preload/types'

const api: PreloadApi = {
  auth: {
    login: (payload: LoginPayload) => ipcRenderer.invoke(AUTH_IPC_CHANNELS.LOGIN, payload),
    logout: (payload: SessionTokenPayload) =>
      ipcRenderer.invoke(AUTH_IPC_CHANNELS.LOGOUT, payload),
    me: (payload: SessionTokenPayload) => ipcRenderer.invoke(AUTH_IPC_CHANNELS.ME, payload)
  },
  user: {
    index: () => ipcRenderer.invoke(USER_IPC_CHANNELS.INDEX),
    store: (payload: StoreUserPayload) =>
      ipcRenderer.invoke(USER_IPC_CHANNELS.STORE, payload),
    delete: (payload: UserShowPayload) =>
      ipcRenderer.invoke(USER_IPC_CHANNELS.DELETE, payload),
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
