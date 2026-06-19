import type {
  LoginPayload,
  LoginResponse,
  LogoutResponse,
  MeResponse,
  SessionTokenPayload,
  ChangePasswordPayload,
  ChangePasswordResponse,
  GenerateMfaSecretResponse,
  EnableMfaPayload,
  EnableMfaResponse,
  DisableMfaPayload,
  DisableMfaResponse,
  VerifyMfaLoginPayload,
  VerifyMfaLoginResponse
} from '../auth/types'
import type {
  CheckUsernamePayload,
  CheckUsernameResponse,
  StoreUserPayload,
  StoreUserResponse,
  UpdateUserPayload,
  UpdateUserResponse,
  UserDeleteResponse,
  UserIndexPayload,
  UserIndexResponse,
  UserShowPayload,
  UserShowResponse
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
import type {
  CategoryDeleteResponse,
  CategoryIndexPayload,
  CategoryIndexResponse,
  CategoryShowPayload,
  CategoryShowResponse,
  StoreCategoryPayload,
  StoreCategoryResponse,
  UpdateCategoryPayload,
  UpdateCategoryResponse
} from '../category/types'
import type {
  ProductDeleteResponse,
  ProductIndexPayload,
  ProductIndexResponse,
  ProductShowPayload,
  ProductShowResponse,
  StoreProductPayload,
  StoreProductResponse,
  UpdateProductPayload,
  UpdateProductResponse
} from '../product/types'
import type {
  GetSettingsResponse,
  UpdateSettingsPayload,
  UpdateSettingsResponse
} from '../settings/types'
import type {
  LocationDeleteResponse,
  LocationIndexPayload,
  LocationIndexResponse,
  LocationShowPayload,
  LocationShowResponse,
  StoreLocationPayload,
  StoreLocationResponse,
  UpdateLocationPayload,
  UpdateLocationResponse
} from '../location/types'
import type {
  GetStockLevelsPayload,
  GetStockLevelsResponse,
  AdjustStockPayload,
  AdjustStockResponse,
  UpdateReorderLevelPayload,
  UpdateReorderLevelResponse
} from '../stock/types'
import type {
  AdjustmentIndexPayload,
  AdjustmentIndexResponse
} from '../adjustment/types'
import type {
  TransferIndexPayload,
  TransferIndexResponse,
  TransferShowResponse,
  StoreTransferPayload,
  StoreTransferResponse,
  UpdateTransferStatusPayload,
  UpdateTransferStatusResponse
} from '../transfer/types'

import type {
  SupplierIndexPayload,
  SupplierIndexResponse,
  SupplierShowPayload,
  SupplierShowResponse,
  StoreSupplierPayload,
  StoreSupplierResponse,
  UpdateSupplierPayload,
  UpdateSupplierResponse,
  SupplierDeleteResponse
} from '../supplier/types'
import type {
  PurchaseOrderIndexPayload,
  PurchaseOrderIndexResponse,
  PurchaseOrderShowPayload,
  PurchaseOrderShowResponse,
  StorePurchaseOrderPayload,
  StorePurchaseOrderResponse,
  UpdatePurchaseOrderStatusPayload,
  UpdatePurchaseOrderStatusResponse,
  ReceivePurchaseOrderItemsPayload,
  ReceivePurchaseOrderItemsResponse,
  PurchaseOrderDeleteResponse
} from '../purchase-order/types'

/** Typed preload bridge surface exposed via contextBridge. */
export type PreloadApi = {
  auth: {
    login: (payload: LoginPayload) => Promise<LoginResponse>
    logout: (payload: SessionTokenPayload) => Promise<LogoutResponse>
    me: (payload: SessionTokenPayload) => Promise<MeResponse>
    verifyMfaLogin: (payload: VerifyMfaLoginPayload) => Promise<VerifyMfaLoginResponse>
    changePassword: (payload: ChangePasswordPayload) => Promise<ChangePasswordResponse>
    generateMfaSecret: (payload: SessionTokenPayload) => Promise<GenerateMfaSecretResponse>
    enableMfa: (payload: EnableMfaPayload) => Promise<EnableMfaResponse>
    disableMfa: (payload: DisableMfaPayload) => Promise<DisableMfaResponse>
  }
  user: {
    index: (payload?: UserIndexPayload) => Promise<UserIndexResponse>
    show: (payload: UserShowPayload) => Promise<UserShowResponse>
    store: (payload: StoreUserPayload) => Promise<StoreUserResponse>
    update: (payload: UpdateUserPayload) => Promise<UpdateUserResponse>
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
  category: {
    index: (payload?: CategoryIndexPayload) => Promise<CategoryIndexResponse>
    show: (payload: CategoryShowPayload) => Promise<CategoryShowResponse>
    store: (payload: StoreCategoryPayload) => Promise<StoreCategoryResponse>
    update: (payload: UpdateCategoryPayload) => Promise<UpdateCategoryResponse>
    delete: (payload: CategoryShowPayload) => Promise<CategoryDeleteResponse>
  }
  product: {
    index: (payload?: ProductIndexPayload) => Promise<ProductIndexResponse>
    show: (payload: ProductShowPayload) => Promise<ProductShowResponse>
    store: (payload: StoreProductPayload) => Promise<StoreProductResponse>
    update: (payload: UpdateProductPayload) => Promise<UpdateProductResponse>
    delete: (payload: ProductShowPayload) => Promise<ProductDeleteResponse>
  }
  settings: {
    get: () => Promise<GetSettingsResponse>
    update: (payload: UpdateSettingsPayload) => Promise<UpdateSettingsResponse>
  }
  location: {
    index: (payload?: LocationIndexPayload) => Promise<LocationIndexResponse>
    show: (payload: LocationShowPayload) => Promise<LocationShowResponse>
    store: (payload: StoreLocationPayload) => Promise<StoreLocationResponse>
    update: (payload: UpdateLocationPayload) => Promise<UpdateLocationResponse>
    delete: (payload: LocationShowPayload) => Promise<LocationDeleteResponse>
  }
  stock: {
    getLevels: (payload: GetStockLevelsPayload) => Promise<GetStockLevelsResponse>
    adjust: (payload: AdjustStockPayload) => Promise<AdjustStockResponse>
    updateReorderLevel: (payload: UpdateReorderLevelPayload) => Promise<UpdateReorderLevelResponse>
  }
  adjustment: {
    index: (payload: AdjustmentIndexPayload) => Promise<AdjustmentIndexResponse>
  }
  transfer: {
    index: (payload: TransferIndexPayload) => Promise<TransferIndexResponse>
    show: (payload: { id: string }) => Promise<TransferShowResponse>
    store: (payload: StoreTransferPayload) => Promise<StoreTransferResponse>
    updateStatus: (payload: UpdateTransferStatusPayload) => Promise<UpdateTransferStatusResponse>
  }
  supplier: {
    index: (payload: SupplierIndexPayload) => Promise<SupplierIndexResponse>
    show: (payload: SupplierShowPayload) => Promise<SupplierShowResponse>
    store: (payload: StoreSupplierPayload) => Promise<StoreSupplierResponse>
    update: (payload: UpdateSupplierPayload) => Promise<UpdateSupplierResponse>
    delete: (payload: SupplierShowPayload) => Promise<SupplierDeleteResponse>
  }
  purchaseOrder: {
    index: (payload: PurchaseOrderIndexPayload) => Promise<PurchaseOrderIndexResponse>
    show: (payload: PurchaseOrderShowPayload) => Promise<PurchaseOrderShowResponse>
    store: (payload: StorePurchaseOrderPayload) => Promise<StorePurchaseOrderResponse>
    updateStatus: (payload: UpdatePurchaseOrderStatusPayload) => Promise<UpdatePurchaseOrderStatusResponse>
    receiveItems: (payload: ReceivePurchaseOrderItemsPayload) => Promise<ReceivePurchaseOrderItemsResponse>
    delete: (payload: PurchaseOrderShowPayload) => Promise<PurchaseOrderDeleteResponse>
  }
}
