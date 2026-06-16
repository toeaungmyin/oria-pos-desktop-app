---
trigger: glob
globs: src/main//*
---

name: Backend Code Patterns Reference
description: Rigorous enforcement of backend architecture rules covering modules, Entities, Repositories, Services, IPC handlers, Seeders, and bootstrapping sequences.
activation: Glob
glob: ""1. Backend Module Anatomy (Vertical Slice)Every feature domain under src/main/modules/[feature]/ is a self-contained slice with a fixed set of files. Each file has a single responsibility and a strict dependency direction.modules/
└── [feature]/
    ├── [feature].entity.ts       # Domain model, maps Prisma record → typed class
    ├── [feature].repository.ts   # Interface + Prisma-backed implementation
    ├── [feature].service.ts      # Business logic, validation, error throwing
    ├── [feature].ipc.ts          # Electron IPC transport handlers
    ├── [feature].schemas.ts      # Re-exports (or owns) Zod schemas from @shared
    └── [feature].seeder.ts       # (Optional) Boot-time idempotent data provisioner
Dependency direction (no reverse imports):ipc → service → repository → entity
                           ↘ shared types / schemas
2. Entity PatternEntities are plain TypeScript classes that decouple the domain model from Prisma's generated types. They expose two critical methods:static fromRecord(record) — maps the raw Prisma query result to the entity.toDTO() — produces the renderer-safe DTO (all Date fields serialized to ISO strings).// user.entity.ts

type UserRecord = { id: string; name: string; created_at: Date; /* ... */ }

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
Rule: Entities never import from @prisma/client directly. They use locally-defined type XxxRecord shapes that mirror the expected query result structure.3. Repository PatternRepositories are the only layer that touches the database. They are defined as an interface + a Prisma-backed class named PrismaXxxRepository.// user.repository.ts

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
Key rules:Always filter by deleted_at: null for soft-deleted models.Store shared Prisma include objects in a module-level const (e.g., authUserInclude) rather than inlining them per-query.Soft delete is implemented as update({ where: { id }, data: { deleted_at: new Date() } }) — never delete().Always return entity objects, never raw Prisma records.// Shared include shape — defined once, reused per-query
const authUserInclude = {
  roles: {
    where: { deleted_at: null },
    include: { role: { include: { permissions: { where: { deleted_at: null }, include: { permission: true } } } } }
  }
} as const
4. Service PatternServices contain all business logic. They accept the repository interface (not the concrete class) via constructor injection.// user.service.ts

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
Domain error classes are co-located in the service file and named after the business rule they represent:export class ValidationError extends Error { constructor(msg: string) { super(msg); this.name = 'ValidationError' } }
export class UserNotFoundError extends Error { constructor(id: string) { super(`User ${id} was not found.`); this.name = 'UserNotFoundError' } }
export class UsernameAlreadyExistsError extends Error { /* ... */ }
export class EmailAlreadyExistsError extends Error { /* ... */ }
Rule: Services never import DatabaseEngine or PrismaClient. They depend only on the repository interface.5. IPC Handler PatternIPC files register ipcMain.handle() listeners and map service errors to typed IpcResult envelopes. They never contain business logic.// user.ipc.ts

function toFailure(error: unknown, fallbackMessage: string) {
  if (error instanceof ValidationError)
    return { success: false as const, error: error.message, code: 'VALIDATION_ERROR' as const }
  if (error instanceof UserNotFoundError)
    return { success: false as const, error: error.message, code: 'NOT_FOUND' as const }

  console.error(fallbackMessage, error)
  return { success: false as const, error: fallbackMessage, code: 'UNKNOWN' as const }
}

export function registerUserIpc(userService: UserService): void {
  ipcMain.handle(USER_IPC_CHANNELS.STORE, async (_event, payload: StoreUserPayload): Promise<StoreUserResponse> => {
    try {
      const user = await userService.store(payload)
      return { success: true, data: user }
    } catch (error) {
      return toFailure(error, 'An unexpected error occurred while creating the user.')
    }
  })
}
Structure rules:One toFailure() helper per module that exhaustively maps domain errors to IpcFailure codes.Every handler is wrapped in a try/catch that catches unknown errors and maps them to code: 'UNKNOWN'.Channel identifiers always come from the XXX_IPC_CHANNELS const defined in @shared.IPC functions are registered via a registerXxxIpc(service) factory, called from bootstrapBackend() in src/main/index.ts.6. Seeder PatternSeeders in src/main/modules/[feature]/[feature].seeder.ts are idempotent provisioners run once per database lifecycle. They:Accept prisma: PrismaClient as a parameter (do not call DatabaseEngine.getInstance() directly).Load their data from a JSON file in resources/seed-data/ via readSeedJson<T>().Use prisma.$transaction([...]) to batch upserts atomically.// permission.seeder.ts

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
The orchestrator (src/main/seed/index.ts) checks the Settings.isDataSeeded gatekeeper before running any seeder:export async function runSeeders(): Promise<void> {
  const prisma = DatabaseEngine.getInstance().getClient()
  const settings = await prisma.settings.findUnique({ where: { id: 'default' } })
  if (settings?.isDataSeeded) { console.info('[seed] Already seeded. Skipping.'); return }

  const permissionIdsByName = await seedPermissions(prisma)
  await seedRoles(prisma, permissionIdsByName)
  await seedUsers(prisma)

  await prisma.settings.upsert({ where: { id: 'default' }, update: { isDataSeeded: true }, create: { id: 'default', isDataSeeded: true } })
}
7. Bootstrapping Order (src/main/index.ts)All backend services are wired in bootstrapBackend() and started before the window is shown. The order is:DatabaseEngine.initialize()
  → runSeeders()
  → new PrismaXxxRepository()
  → new XxxService(repository)
  → registerXxxIpc(service)
  → createWindow()
Service instances are created inline — there is no IoC container. Dependencies are passed via constructor, not imported as singletons.async function bootstrapBackend(): Promise<void> {
  await DatabaseEngine.getInstance().initialize()
  await runSeeders()

  const userService = new UserService(new PrismaUserRepository())
  registerUserIpc(userService)
  // ...
}
8. Adding a New Feature Module — Checklist (Backend)When adding a new feature (e.g., product):Backend (Main Process):[ ] src/shared/product/types.ts — channels, payloads, DTOs, response aliases[ ] src/shared/product/schemas.ts — Zod schemas, form schema, mapper functions[ ] src/shared/types.ts — add export * from './product/types' and ./product/schemas[ ] src/shared/preload/types.ts — add product namespace to PreloadApi[ ] src/main/modules/product/product.entity.ts — domain model[ ] src/main/modules/product/product.repository.ts — interface + Prisma implementation[ ] src/main/modules/product/product.service.ts — business logic + domain errors[ ] src/main/modules/product/product.ipc.ts — registerProductIpc() + toFailure()[ ] src/main/index.ts — wire new PrismaProductRepository() → new ProductService() → registerProductIpc()[ ] prisma/schema.prisma — add model + run prisma migrate dev
