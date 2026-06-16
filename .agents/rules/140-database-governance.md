---
trigger: glob
globs: prisma/schema.prisma
---

name: Database Schema & Migration Governance
description: Enforces strict structural synchronization rules for Prisma schemas, query configurations, mandatory auditing fields, and snake_case column names.

1. Mandatory Audit & Soft-Delete FieldsTo ensure seamless data synchronization and support the codebase's mandatory soft-delete architectural design pattern, EVERY table model defined inside prisma/schema.prisma MUST explicitly include the following three tracking fields:model YourModelName {
  // ... core model properties

  created_at    DateTime  @default(now())
  updated_at    DateTime  @updatedAt
  deleted_at    DateTime?
}
Constraints & Validation Rules:No Hard Deletes: All deletion operations must be performed as soft-deletes via the deleted_at timestamp. Direct database hard-deletions are strictly prohibited.Automatic Timestamps: The updated_at field must use the native Prisma @updatedAt decorator to keep auditing tracking synchronized.

2. Strict Snake Case Column NamesEvery field, column, relation key, and attribute defined inside any Prisma model block MUST use strictly lowercase snake_case.Rules & Schema Examples:Prisma Attributes: Scalar variables, foreign key pointers, unique identifiers, and index names must use lowercase snake_case (e.g., first_name, email_address, product_id).Model casing vs Column casing: While the model name itself must use PascalCase to yield cleaner TypeScript definitions, all interior columns must remain lowercase snake_case.Prisma @map and @@map Usage: Where necessary to translate legacy databases, always ensure mapped table names and physical column properties are in explicit snake_case.// Correct Database Column Naming Pattern
model UserSession {
  id            String    @id @default(uuid())
  session_token String    @unique
  user_id       String
  ip_address    String?
  created_at    DateTime  @default(now())
  updated_at    DateTime  @updatedAt
  deleted_at    DateTime?
}

3. Query Filtering EnforcementWhen writing direct database queries inside any file mapping to src/main/modules/[feature]/[feature].repository.ts:Default Filter State: Every read query (findMany, findFirst, findUnique, count) must explicitly inline the soft-delete gatekeeper clause:where: { deleted_at: null }
Nested Relations: When fetching deep relation include maps via nested Prisma blocks, the where: { deleted_at: null } filter condition must be applied to the child datasets recursively.

4. Migration and Schema Mutation FlowWhen changing data structures or initializing database updates, follow this absolute engineering order:Schema Declaration: Append or modify models exclusively inside prisma/schema.prisma, checking that the mandatory fields (created_at, updated_at, deleted_at) are appended and all attributes use snake_case.Migration Generation: Instruct the engine execution layer to process the changes via the development command: prisma migrate dev.Client Generation: Regenerate the types contract wrapper layer to sync active database engine definitions into the node modules dependency tree.Seed Provisioning: If the model requires system bootstrapping dependencies, immediately modify or create a corresponding data seeder file under src/main/modules/[feature]/[feature].seeder.ts.
