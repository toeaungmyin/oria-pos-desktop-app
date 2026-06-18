/*
  Warnings:

  - You are about to drop the `AssignedAttribute` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AttributeKey` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AttributeValue` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `variant_name` on the `ProductVariant` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "AssignedAttribute_attribute_value_id_idx";

-- DropIndex
DROP INDEX "AssignedAttribute_variant_id_idx";

-- DropIndex
DROP INDEX "AttributeKey_name_idx";

-- DropIndex
DROP INDEX "AttributeValue_attribute_key_id_idx";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "AssignedAttribute";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "AttributeKey";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "AttributeValue";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "ProductAttributeKey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "product_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "ProductAttributeKey_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductVariantAttributeValue" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "value" TEXT NOT NULL,
    "variant_id" TEXT NOT NULL,
    "attribute_key_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "ProductVariantAttributeValue_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "ProductVariant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProductVariantAttributeValue_attribute_key_id_fkey" FOREIGN KEY ("attribute_key_id") REFERENCES "ProductAttributeKey" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ProductVariant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "selling_price" INTEGER NOT NULL,
    "cost_price" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    "product_id" TEXT NOT NULL,
    CONSTRAINT "ProductVariant_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ProductVariant" ("cost_price", "created_at", "deleted_at", "id", "product_id", "selling_price", "sku", "updated_at") SELECT "cost_price", "created_at", "deleted_at", "id", "product_id", "selling_price", "sku", "updated_at" FROM "ProductVariant";
DROP TABLE "ProductVariant";
ALTER TABLE "new_ProductVariant" RENAME TO "ProductVariant";
CREATE INDEX "ProductVariant_sku_idx" ON "ProductVariant"("sku");
CREATE INDEX "ProductVariant_product_id_idx" ON "ProductVariant"("product_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "ProductAttributeKey_product_id_idx" ON "ProductAttributeKey"("product_id");

-- CreateIndex
CREATE INDEX "ProductVariantAttributeValue_variant_id_idx" ON "ProductVariantAttributeValue"("variant_id");

-- CreateIndex
CREATE INDEX "ProductVariantAttributeValue_attribute_key_id_idx" ON "ProductVariantAttributeValue"("attribute_key_id");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariantAttributeValue_variant_id_attribute_key_id_key" ON "ProductVariantAttributeValue"("variant_id", "attribute_key_id");
