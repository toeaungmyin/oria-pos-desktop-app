-- Add audit timestamps to junction tables; normalize User deleted_at column order (no data change).
PRAGMA foreign_keys=OFF;

ALTER TABLE "UserRole" ADD COLUMN "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "UserRole" ADD COLUMN "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "UserRole" ADD COLUMN "deleted_at" DATETIME;

ALTER TABLE "RolePermission" ADD COLUMN "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "RolePermission" ADD COLUMN "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "RolePermission" ADD COLUMN "deleted_at" DATETIME;

PRAGMA foreign_keys=ON;
