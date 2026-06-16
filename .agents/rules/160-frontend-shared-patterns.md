---
trigger: glob
globs: src/{shared,renderer}//*
---

name: Frontend and Shared Contracts Patterns Reference

description: Rigorous enforcement of frontend client rules covering IPC response envelopes, shared layers, preload hooks, Zustand stores, and React functional hooks.

1. IPC Result Envelope (IpcResult<T>)All IPC responses use a discriminated union. The renderer checks response.success before accessing data.// src/shared/ipc/types.ts

export type IpcSuccess<T> = { success: true; data: T }
export type IpcFailure = {
  success: false
  error: string
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'EMAIL_EXISTS' | 'USERNAME_EXISTS' | 'PHONE_EXISTS' | 'INVALID_CREDENTIALS' | 'UNKNOWN' | /* ... */
}
export type IpcResult<T> = IpcSuccess<T> | IpcFailure
// Usage in renderer hook
const response = await window.api.user.store(payload)
if (response.success) {
  // response.data is typed as UserDTO
} else {
  // response.error is string, response.code is the error code
}
2. Shared Layer (src/shared/)The src/shared/ folder is the only way the renderer and main process share types. It compiles into both bundles and must never import from src/main/ or src/renderer/.Each feature subdirectory contains:shared/
└── [feature]/
    ├── types.ts    # IPC channel identifiers, payload types, DTO types, response type aliases
    └── schemas.ts  # Zod schemas (server-side validation + client-side form schemas)
types.ts structure:// shared/user/types.ts

export const USER_IPC_CHANNELS = {
  INDEX: 'user:index',
  STORE: 'user:store',
  // ...
} as const

export type UserIpcChannel = (typeof USER_IPC_CHANNELS)[keyof typeof USER_IPC_CHANNELS]

export type UserDTO = { id: string; name: string; /* ... */ }

export type StoreUserPayload = { name: string; username: string; password: string; /* ... */ }

export type UserIndexResponse = IpcResult<UserDTO[]>
export type StoreUserResponse = IpcResult<UserDTO>
schemas.ts structure:// shared/user/schemas.ts

// Server-side IPC validation schema
export const storeUserSchema = z.object({ name: z.string().min(1), /* ... */ })

// Client-side React Hook Form schema (string fields only — no transforms)
export const createUserFormSchema = z.object({ name: z.string().min(1), /* ... */ })

// Types inferred from schemas
export type StoreUserSchema = z.infer<typeof storeUserSchema>
export type CreateUserFormValues = z.infer<typeof createUserFormSchema>

// Mapper from form values to IPC payload
export function mapCreateUserFormToStorePayload(values: CreateUserFormValues): StoreUserPayload { /* ... */ }
Rule: The main barrel src/shared/types.ts re-exports everything from all sub-modules via export * from './[feature]/types'.3. Preload Bridge ContractThe PreloadApi type in src/shared/preload/types.ts is the authoritative shape of window.api in the renderer. It must be updated every time a new IPC handler is registered.// shared/preload/types.ts

export type PreloadApi = {
  auth: {
    login: (payload: LoginPayload) => Promise<LoginResponse>
    logout: (payload: SessionTokenPayload) => Promise<LogoutResponse>
    me: (payload: SessionTokenPayload) => Promise<MeResponse>
  }
  user: {
    index: () => Promise<UserIndexResponse>
    store: (payload: StoreUserPayload) => Promise<StoreUserResponse>
    // ...
  }
  // Add new feature namespaces here
}
4. Zustand Store Pattern (Renderer)Global stores live in src/renderer/src/stores/[feature]-store.ts and are created with create<State>().// auth-store.ts

type AuthState = {
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
  user: AuthUser | null
  bootstrap: () => Promise<void>
  login: (values: LoginFormValues) => Promise<LoginResult>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'idle',
  user: null,
  bootstrap: async () => { /* ... */ },
  login: async (values) => {
    const response = await window.api.auth.login(mapLoginFormToPayload(values))
    if (response.success) {
      set({ status: 'authenticated', user: response.data.user })
      return { success: true }
    }
    return { success: false, error: response.error }
  },
  logout: async () => { /* ... */ }
}))
Rules:Actions live inside the create callback alongside the state they mutate.Helper functions (e.g., applySession, clearedState) are pure module-level functions that return Partial<State> objects — never inline complex set() logic.localStorage persistence is handled manually (not via zustand/middleware) to keep the store explicit.5. Feature Hook Pattern (Renderer)IPC calls in the renderer are encapsulated in feature-scoped hooks inside the component's hooks/ folder. Hooks own loading/error state; they do not use global Zustand stores for ephemeral fetch state.Query hook (read)// hooks/use-users.ts

export function useUsers() {
  const [state, setState] = useState<{ users: UserDTO[]; error: string | null; isLoading: boolean }>({
    users: [], error: null, isLoading: true
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const response = await window.api.user.index()
      if (response.success) setState({ users: response.data, error: null, isLoading: false })
      else setState({ users: [], error: response.error, isLoading: false })
    } catch (error) {
      setState({ users: [], error: (error as Error).message, isLoading: false })
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  return { ...state, refresh }
}
Mutation hook (write)// hooks/use-user-store.ts

export function useUserStore() {
  const [state, setState] = useState<{ user: UserDTO | null; error: string | null; isLoading: boolean }>({
    user: null, error: null, isLoading: false
  })

  const store = useCallback(async (payload: StoreUserPayload): Promise<StoreUserResponse> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const response = await window.api.user.store(payload)
      if (response.success) setState({ user: response.data, error: null, isLoading: false })
      else setState({ user: null, error: response.error, isLoading: false })
      return response
    } catch (error) {
      const msg = (error as Error).message
      setState({ user: null, error: msg, isLoading: false })
      return { success: false, error: msg, code: 'UNKNOWN' }
    }
  }, [])

  const reset = useCallback(() => setState({ user: null, error: null, isLoading: false }), [])
  return { ...state, store, reset }
}
Barrel export — every hooks/ folder exposes a single index.ts:// hooks/index.ts
export * from './use-users'
export * from './use-user-store'
6. Adding a New Feature Module — Checklist (Frontend)When adding a new feature (e.g., product):Frontend (Renderer):[ ] src/renderer/src/components/features/product/hooks/use-products.ts — query hook[ ] src/renderer/src/components/features/product/hooks/index.ts — barrel export[ ] src/renderer/src/components/features/product/components/ — UI components[ ] src/renderer/src/routes/product/ — TanStack file-based routes
