# Code Patterns Reference

This document catalogs the recurring implementation patterns used across every layer of this application. Follow these patterns exactly when adding new features. Do not invent alternative structures without updating this guide first.

---

## 1. Backend Module Anatomy (Vertical Slice)

Every feature domain under `src/main/modules/[feature]/` is a self-contained slice with a fixed set of files. Each file has a single responsibility and a strict dependency direction.

```
modules/
└── [feature]/
    ├── [feature].entity.ts       # Domain model, maps Prisma record → typed class
    ├── [feature].repository.ts   # Interface + Prisma-backed implementation
    ├── [feature].service.ts      # Business logic, validation, error throwing
    ├── [feature].ipc.ts          # Electron IPC transport handlers
    ├── [feature].schemas.ts      # Re-exports (or owns) Zod schemas from @shared
    └── [feature].seeder.ts       # (Optional) Boot-time idempotent data provisioner
```

Dependency direction (no reverse imports):

```
ipc → service → repository → entity
                           ↘ shared types / schemas
```

---

## 2. Entity Pattern

Entities are plain TypeScript classes that **decouple the domain model from Prisma's generated types**. They expose two critical methods:

- `static fromRecord(record)` — maps the raw Prisma query result to the entity.
- `toDTO()` — produces the renderer-safe DTO (all `Date` fields serialized to ISO strings).

```ts
// user.entity.ts

type UserRecord = { id: string; name: string; created_at: Date /* ... */ }

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly created_at: Date
    // ...
  ) {}

  static fromRecord(record: UserRecord): UserEntity {
    return new UserEntity(record.id, record.name, record.created_at)
  }

  toDTO(): UserDTO {
    return {
      id: this.id,
      name: this.name,
      created_at: this.created_at.toISOString()
    }
  }
}
```

> **Rule**: Entities never import from `@prisma/client` directly. They use locally-defined `type XxxRecord` shapes that mirror the expected query result structure.

---

## 3. Repository Pattern

Repositories are the **only layer that touches the database**. They are defined as an interface + a Prisma-backed class named `PrismaXxxRepository`.

```ts
// user.repository.ts

export interface IUserRepository {
  findAll(): Promise<UserEntity[]>
  findById(id: string): Promise<UserEntity | null>
  create(input: StoreUserInput): Promise<UserEntity>
  update(id: string, input: UpdateUserInput): Promise<UserEntity>
  delete(id: string): Promise<void>
}

export class PrismaUserRepository implements IUserRepository {
  async findAll(): Promise<UserEntity[]> {
    const records = await DatabaseEngine.getInstance()
      .getClient()
      .user.findMany({ where: { deleted_at: null }, orderBy: { created_at: 'desc' } })

    return records.map((record) => UserEntity.fromRecord(record))
  }

  // ... other methods
}
```

**Key rules:**

- Always filter by `deleted_at: null` for soft-deleted models.
- Store shared Prisma `include` objects in a module-level `const` (e.g., `authUserInclude`) rather than inlining them per-query.
- Soft delete is implemented as `update({ where: { id }, data: { deleted_at: new Date() } })` — never `delete()`.
- Always return entity objects, never raw Prisma records.

```ts
// Shared include shape — defined once, reused per-query
const authUserInclude = {
  roles: {
    where: { deleted_at: null },
    include: {
      role: {
        include: { permissions: { where: { deleted_at: null }, include: { permission: true } } }
      }
    }
  }
} as const
```

---

## 4. Service Pattern

Services contain **all business logic**. They accept the repository interface (not the concrete class) via constructor injection.

```ts
// user.service.ts

export class UserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async store(payload: StoreUserPayload): Promise<UserDTO> {
    const input = this.parse(storeUserSchema, payload) // 1. Validate
    // 2. Uniqueness checks
    const existing = await this.userRepository.findByUsername(input.username)
    if (existing) throw new UsernameAlreadyExistsError(input.username)
    // 3. Mutate
    const user = await this.userRepository.create({ ...input })
    return user.toDTO() // 4. Return DTO
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)
    if (!result.success) {
      throw new ValidationError(result.error.issues.map((i) => i.message).join(' '))
    }
    return result.data
  }
}
```

**Domain error classes** are co-located in the service file and named after the business rule they represent:

```ts
export class ValidationError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'ValidationError'
  }
}
export class UserNotFoundError extends Error {
  constructor(id: string) {
    super(`User ${id} was not found.`)
    this.name = 'UserNotFoundError'
  }
}
export class UsernameAlreadyExistsError extends Error {
  /* ... */
}
export class EmailAlreadyExistsError extends Error {
  /* ... */
}
```

> **Rule**: Services never import `DatabaseEngine` or `PrismaClient`. They depend only on the repository interface.

---

## 5. IPC Handler Pattern

IPC files register `ipcMain.handle()` listeners and map service errors to typed `IpcResult` envelopes. They **never contain business logic**.

```ts
// user.ipc.ts

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError)
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  if (error instanceof UserNotFoundError)
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

export function registerUserIpc(userService: UserService): void {
  ipcMain.handle(
    USER_IPC_CHANNELS.STORE,
    async (_event, payload: StoreUserPayload): Promise<StoreUserResponse> => {
      try {
        const user = await userService.store(payload)
        return { success: true, data: user }
      } catch (error) {
        return toFailure(error, 'An unexpected error occurred while creating the user.')
      }
    }
  )
}
```

**Structure rules:**

- One `toFailure()` helper per module that exhaustively maps domain errors to `IpcFailure` codes.
- Every handler is wrapped in a `try/catch` that catches unknown errors and maps them to `code: 'UNKNOWN'`.
- Channel identifiers always come from the `XXX_IPC_CHANNELS` const defined in `@shared`.
- IPC functions are registered via a `registerXxxIpc(service)` factory, called from `bootstrapBackend()` in `src/main/index.ts`.

---

## 6. IPC Result Envelope (`IpcResult<T>`)

All IPC responses use a discriminated union. The renderer checks `response.success` before accessing `data`.

```ts
// src/shared/ipc/types.ts

export type IpcSuccess<T> = { success: true; data: T }
export type IpcFailure = {
  success: false
  error: string
  code: 'VALIDATION_ERROR' | 'NOT_FOUND' | 'EMAIL_EXISTS' | 'USERNAME_EXISTS' | 'PHONE_EXISTS' | 'INVALID_CREDENTIALS' | 'UNKNOWN' | /* ... */
}
export type IpcResult<T> = IpcSuccess<T> | IpcFailure
```

```ts
// Usage in renderer hook
const response = await window.api.user.store(payload)
if (response.success) {
  // response.data is typed as UserDTO
} else {
  // response.error is string, response.code is the error code
}
```

---

## 7. Shared Layer (`src/shared/`)

The `src/shared/` folder is the **only way** the renderer and main process share types. It compiles into both bundles and must never import from `src/main/` or `src/renderer/`.

Each feature subdirectory contains:

```
shared/
└── [feature]/
    ├── types.ts    # IPC channel identifiers, payload types, DTO types, response type aliases
    └── schemas.ts  # Zod schemas (server-side validation + client-side form schemas)
```

**`types.ts` structure:**

```ts
// shared/user/types.ts

export const USER_IPC_CHANNELS = {
  INDEX: 'user:index',
  STORE: 'user:store'
  // ...
} as const

export type UserIpcChannel = (typeof USER_IPC_CHANNELS)[keyof typeof USER_IPC_CHANNELS]

export type UserDTO = { id: string; name: string /* ... */ }

export type StoreUserPayload = { name: string; username: string; password: string /* ... */ }

export type UserIndexResponse = IpcResult<UserDTO[]>
export type StoreUserResponse = IpcResult<UserDTO>
```

**`schemas.ts` structure:**

```ts
// shared/user/schemas.ts

// Server-side IPC validation schema
export const storeUserSchema = z.object({ name: z.string().min(1) /* ... */ })

// Client-side React Hook Form schema (string fields only — no transforms)
export const createUserFormSchema = z.object({ name: z.string().min(1) /* ... */ })

// Types inferred from schemas
export type StoreUserSchema = z.infer<typeof storeUserSchema>
export type CreateUserFormValues = z.infer<typeof createUserFormSchema>

// Mapper from form values to IPC payload
export function mapCreateUserFormToStorePayload(values: CreateUserFormValues): StoreUserPayload {
  /* ... */
}
```

> **Rule**: The main barrel `src/shared/types.ts` re-exports everything from all sub-modules via `export * from './[feature]/types'`.

---

## 8. Preload Bridge Contract

The `PreloadApi` type in `src/shared/preload/types.ts` is the **authoritative shape** of `window.api` in the renderer. It must be updated every time a new IPC handler is registered.

```ts
// shared/preload/types.ts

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
```

---

## 9. Zustand Store Pattern (Renderer)

Global stores live in `src/renderer/src/stores/[feature]-store.ts` and are created with `create<State>()`.

```ts
// auth-store.ts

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
  bootstrap: async () => {
    /* ... */
  },
  login: async (values) => {
    const response = await window.api.auth.login(mapLoginFormToPayload(values))
    if (response.success) {
      set({ status: 'authenticated', user: response.data.user })
      return { success: true }
    }
    return { success: false, error: response.error }
  },
  logout: async () => {
    /* ... */
  }
}))
```

**Rules:**

- Actions live inside the `create` callback alongside the state they mutate.
- Helper functions (e.g., `applySession`, `clearedState`) are pure module-level functions that return `Partial<State>` objects — never inline complex `set()` logic.
- `localStorage` persistence is handled manually (not via `zustand/middleware`) to keep the store explicit.

---

## 10. Feature Hook Pattern (Renderer)

IPC calls in the renderer are encapsulated in feature-scoped hooks inside the component's `hooks/` folder. Hooks own loading/error state; they do **not** use global Zustand stores for ephemeral fetch state.

### Query hook (read)

```ts
// hooks/use-users.ts

export function useUsers() {
  const [state, setState] = useState<{
    users: UserDTO[]
    error: string | null
    isLoading: boolean
  }>({
    users: [],
    error: null,
    isLoading: true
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

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { ...state, refresh }
}
```

### Mutation hook (write)

```ts
// hooks/use-user-store.ts

export function useUserStore() {
  const [state, setState] = useState<{
    user: UserDTO | null
    error: string | null
    isLoading: boolean
  }>({
    user: null,
    error: null,
    isLoading: false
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
```

**Barrel export** — every `hooks/` folder exposes a single `index.ts`:

```ts
// hooks/index.ts
export * from './use-users'
export * from './use-user-store'
```

---

## 11. Seeder Pattern

Seeders in `src/main/modules/[feature]/[feature].seeder.ts` are idempotent provisioners run once per database lifecycle. They:

1. Accept `prisma: PrismaClient` as a parameter (do **not** call `DatabaseEngine.getInstance()` directly).
2. Load their data from a JSON file in `resources/seed-data/` via `readSeedJson<T>()`.
3. Use `prisma.$transaction([...])` to batch upserts atomically.

```ts
// permission.seeder.ts

export async function seedPermissions(prisma: PrismaClient): Promise<Map<string, string>> {
  const definitions = readSeedJson<SeedPermissionDefinition[]>('seed-data/permissions.data.json')

  const records = await prisma.$transaction(
    definitions.map((def) =>
      prisma.permission.upsert({
        where: { name: def.name },
        update: { description: def.description, deleted_at: null },
        create: { name: def.name, description: def.description }
      })
    )
  )

  return new Map(records.map((r) => [r.name, r.id]))
}
```

The orchestrator (`src/main/seed/index.ts`) checks the `Settings.isDataSeeded` gatekeeper before running any seeder:

```ts
export async function runSeeders(): Promise<void> {
  const prisma = DatabaseEngine.getInstance().getClient()
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } })
  if (settings?.isDataSeeded) {
    console.info('[seed] Already seeded. Skipping.')
    return
  }

  const permissionIdsByName = await seedPermissions(prisma)
  await seedRoles(prisma, permissionIdsByName)
  await seedUsers(prisma)

  await prisma.settings.upsert({
    where: { id: 'default' },
    update: { isDataSeeded: true },
    create: { id: 'default', isDataSeeded: true }
  })
}
```

---

## 12. Bootstrapping Order (`src/main/index.ts`)

All backend services are wired in `bootstrapBackend()` and started before the window is shown. The order is:

```
DatabaseEngine.initialize()
  → runSeeders()
  → new PrismaXxxRepository()
  → new XxxService(repository)
  → registerXxxIpc(service)
  → createWindow()
```

Service instances are created inline — there is no IoC container. Dependencies are passed via constructor, not imported as singletons.

```ts
async function bootstrapBackend(): Promise<void> {
  await DatabaseEngine.getInstance().initialize()
  await runSeeders()

  const userService = new UserService(new PrismaUserRepository())
  registerUserIpc(userService)
  // ...
}
```

---

## 13. Adding a New Feature Module — Checklist

When adding a new feature (e.g., `product`):

**Backend (Main Process):**

- [ ] `src/shared/product/types.ts` — channels, payloads, DTOs, response aliases
- [ ] `src/shared/product/schemas.ts` — Zod schemas, form schema, mapper functions
- [ ] `src/shared/types.ts` — add `export * from './product/types'` and `./product/schemas`
- [ ] `src/shared/preload/types.ts` — add `product` namespace to `PreloadApi`
- [ ] `src/main/modules/product/product.entity.ts` — domain model
- [ ] `src/main/modules/product/product.repository.ts` — interface + Prisma implementation
- [ ] `src/main/modules/product/product.service.ts` — business logic + domain errors
- [ ] `src/main/modules/product/product.ipc.ts` — `registerProductIpc()` + `toFailure()`
- [ ] `src/main/index.ts` — wire `new PrismaProductRepository()` → `new ProductService()` → `registerProductIpc()`
- [ ] `prisma/schema.prisma` — add model + run `prisma migrate dev`

**Frontend (Renderer):**

- [ ] `src/renderer/src/components/features/product/hooks/use-products.ts` — query hook
- [ ] `src/renderer/src/components/features/product/hooks/index.ts` — barrel export
- [ ] `src/renderer/src/components/features/product/components/` — UI components
- [ ] `src/renderer/src/routes/product/` — TanStack file-based routes
