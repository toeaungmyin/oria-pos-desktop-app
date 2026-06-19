// ---------------------------------------------------------------------------
// Shared IPC contracts & DTOs
// Consumed by main (IPC marshaling), preload (bridge typing), and renderer.
// The renderer must never import Prisma or main-process modules.
// ---------------------------------------------------------------------------

export * from './ipc/types'
export * from './auth/types'
export * from './auth/schemas'
export * from './user/types'
export * from './user/schemas'
export * from './category/types'
export * from './category/schemas'
export * from './settings/types'
export * from './settings/schemas'
export * from './location/types'
export * from './location/schemas'
export * from './stock/types'
export * from './stock/schemas'
export * from './adjustment/types'
export * from './adjustment/schemas'
export * from './transfer/types'
export * from './transfer/schemas'
export * from './supplier/types'
export * from './supplier/schemas'
export * from './purchase-order/types'
export * from './purchase-order/schemas'
export * from './preload/types'

