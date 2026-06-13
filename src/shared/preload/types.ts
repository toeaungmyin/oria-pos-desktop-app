import type {
  LoginPayload,
  LoginResponse,
  LogoutResponse,
  MeResponse,
  SessionTokenPayload
} from '../auth/types'
import type {
  CheckUsernamePayload,
  CheckUsernameResponse,
  StoreUserPayload,
  StoreUserResponse,
  UserDeleteResponse,
  UserIndexResponse,
  UserShowPayload
} from '../user/types'
import type {
  PermissionDeleteResponse,
  PermissionIndexResponse,
  PermissionShowPayload,
  PermissionShowResponse,
  StorePermissionPayload,
  StorePermissionResponse,
  UpdatePermissionPayload,
  UpdatePermissionResponse
} from '../permission/types'
import type {
  RoleDeleteResponse,
  RoleIndexResponse,
  RoleShowPayload,
  RoleShowResponse,
  StoreRolePayload,
  StoreRoleResponse,
  UpdateRolePayload,
  UpdateRoleResponse
} from '../role/types'

/** Typed preload bridge surface exposed via contextBridge. */
export type PreloadApi = {
  auth: {
    login: (payload: LoginPayload) => Promise<LoginResponse>
    logout: (payload: SessionTokenPayload) => Promise<LogoutResponse>
    me: (payload: SessionTokenPayload) => Promise<MeResponse>
  }
  user: {
    index: () => Promise<UserIndexResponse>
    store: (payload: StoreUserPayload) => Promise<StoreUserResponse>
    delete: (payload: UserShowPayload) => Promise<UserDeleteResponse>
    checkUsername: (payload: CheckUsernamePayload) => Promise<CheckUsernameResponse>
  }
  role: {
    index: () => Promise<RoleIndexResponse>
    show: (payload: RoleShowPayload) => Promise<RoleShowResponse>
    store: (payload: StoreRolePayload) => Promise<StoreRoleResponse>
    update: (payload: UpdateRolePayload) => Promise<UpdateRoleResponse>
    delete: (payload: RoleShowPayload) => Promise<RoleDeleteResponse>
  }
  permission: {
    index: () => Promise<PermissionIndexResponse>
    show: (payload: PermissionShowPayload) => Promise<PermissionShowResponse>
    store: (payload: StorePermissionPayload) => Promise<StorePermissionResponse>
    update: (payload: UpdatePermissionPayload) => Promise<UpdatePermissionResponse>
    delete: (payload: PermissionShowPayload) => Promise<PermissionDeleteResponse>
  }
}
