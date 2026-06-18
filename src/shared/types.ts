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
export * from './preload/types'

