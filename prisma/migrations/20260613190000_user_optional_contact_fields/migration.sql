-- Make name required and email optional.
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "username" TEXT NOT NULL,
    "phone_number" TEXT,
    "password" TEXT NOT NULL,
    "deleted_at" DATETIME,
    "last_login_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

INSERT INTO "new_User" (
    "id",
    "name",
    "email",
    "username",
    "phone_number",
    "password",
    "deleted_at",
    "last_login_at",
    "created_at",
    "updated_at"
)
SELECT
    "id",
    COALESCE(NULLIF(TRIM("name"), ''), "username"),
    "email",
    "username",
    "phone_number",
    "password",
    "deleted_at",
    "last_login_at",
    "created_at",
    "updated_at"
FROM "User";

DROP TABLE "User";

ALTER TABLE "new_User" RENAME TO "User";

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_phone_number_key" ON "User"("phone_number");

PRAGMA foreign_keys=ON;
