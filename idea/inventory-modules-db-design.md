datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ==========================================
// SQLITE DATA TYPE STRATEGIES
// ==========================================
//
// 1. Soft-Delete Ripple Effect (Cascading Soft-Deletes)
//    - Application-level business logic (Services/Repositories) must handle cascade deletes.
//    - Example: Soft-deleting a Product must automatically trigger a soft-delete on all of its
//      associated ProductVariant records, which in turn soft-deletes their StockItems.
//
// 2. The SKU Lockout Problem (Unique Constraints + Soft Delete)
//    - SQLite does not natively support Postgres-style partial indexes via standard Prisma schema syntax.
//    - If @unique is defined on fields like `sku`, `barcode`, `order_number`, or `transfer_number`,
//      soft-deleting a row and creating a new one with the same value will trigger a Unique Constraint Violation.
//
//    Solution Applied:
//    - Removed direct `@unique` decorators from business-uniqueness columns.
//    - Standardised these columns as standard indexed fields (`@@index`).
//    - Enforced validation at the Application/Service layer (verifying uniqueness where `deleted_at IS NULL`).
//
// 3. Floating-Point Pitfalls (Float vs. Integer for Currency)
//    - SQLite lacks a native fixed-point Decimal class. Using `Float` for monetary quantities leads to IEEE 754
//      rounding errors over time, causing discrepancies in reports.
//
//    Solution Applied:
//    - Financial fields (`selling_price`, `cost_price`, `unit_cost`, `total_cost`) are represented as `Int` (Integers).
//    - These fields store the absolute value in the smallest currency unit (e.g. cents/pence: $19.99 is stored as 1999).
//    - The application layer/frontend handles converting these values to standard decimal formats for display.
//    - Non-financial physical counts/quantities (`quantity_on_hand`, `reorder_level`, `reserved_stock`, `quantity`)
//      and percentage rates (`tax_rate`) continue to use `Float` as fractional counts are expected and do not suffer
//      from cumulative currency summation drift.

// ==========================================
// ENUMS (Represented as String in SQLite)
// ==========================================
//
// ProductStatus:
//   - ACTIVE
//   - INACTIVE
//   - DRAFT
//
// OrderStatus:
//   - PENDING
//   - ORDERED
//   - PARTIAL
//   - RECEIVED
//   - CANCELLED
//
// MovementType:
//   - SALE
//   - PURCHASE
//   - RETURN
//   - ADJUSTMENT
//   - TRANSFER_IN
//   - TRANSFER_OUT
//
// TransferStatus:
//   - PENDING
//   - IN_TRANSIT
//   - COMPLETED
//   - CANCELLED

// ==========================================
// MODELS
// ==========================================

/// 1. Product (Acts as the Parent/Template model)
model Product {
  id              String           @id @default(uuid())
  name            String           // e.g., "Classic Crewneck T-Shirt"
  description     String?
  status          String           @default("ACTIVE") // Valid values: ACTIVE, INACTIVE, DRAFT
  tax_rate        Float            @default(0.00) // Percentage rate (e.g. 8.25 for 8.25%)
  unit_of_measure String           // e.g., "pcs", "kg", "box"
  created_at      DateTime         @default(now())
  updated_at      DateTime         @updatedAt
  deleted_at      DateTime?

  // Relationships
  category_id     String
  category        Category         @relation(fields: [category_id], references: [id])
  
  variants        ProductVariant[]

  @@index([category_id])
}

/// 1b. Product Variant (The actual sellable/inventory-tracked object)
model ProductVariant {
  id              String              @id @default(uuid())
  sku             String              // Business uniqueness validated at app-level (or via partial DB index)
  variant_name    String?             // e.g., "Black / Medium" (Generated helper string)

  // Pricing values are stored as integers in the lowest currency subunit (cents)
  selling_price   Int
  cost_price      Int 
  
  created_at      DateTime            @default(now())
  updated_at      DateTime            @updatedAt
  deleted_at      DateTime?

  // Relationships
  product_id      String
  product         Product             @relation(fields: [product_id], references: [id], onDelete: Cascade)
  
  // Dynamic Option Relationships
  assigned_attributes AssignedAttribute[]

  // All tracking/transaction links point to the ProductVariant
  barcodes        BarcodeMapping[]
  stocks          StockItem[]
  po_items        PurchaseOrderItem[]
  movements       StockMovement[]
  adjustments     StockAdjustment[]
  transfer_items  StockTransferItem[]

  @@index([sku])
  @@index([product_id])
}

/// 1c. Attribute Key (Represents the concept, e.g., "Color", "Storage", "Size")
model AttributeKey {
  id              String           @id @default(uuid())
  name            String           // e.g., "Storage" (Uniqueness validated at app-level due to soft deletes)
  created_at      DateTime         @default(now())
  updated_at      DateTime         @updatedAt
  deleted_at      DateTime?

  values          AttributeValue[]

  @@index([name])
}

/// 1d. Attribute Value (Represents the concrete options, e.g., "128GB", "Red", "XL")
model AttributeValue {
  id               String              @id @default(uuid())
  value            String              // e.g., "256GB"
  
  attribute_key_id String
  attribute_key    AttributeKey        @relation(fields: [attribute_key_id], references: [id], onDelete: Cascade)
  
  created_at       DateTime            @default(now())
  updated_at       DateTime            @updatedAt
  deleted_at       DateTime?

  assigned_to      AssignedAttribute[]

  @@index([attribute_key_id])
}

/// 1e. Assigned Attribute (Join table linking a ProductVariant to its specific AttributeValues)
model AssignedAttribute {
  variant_id         String
  attribute_value_id String
  created_at         DateTime       @default(now())
  updated_at         DateTime       @updatedAt
  deleted_at         DateTime?

  variant            ProductVariant @relation(fields: [variant_id], references: [id], onDelete: Cascade)
  attribute_value    AttributeValue @relation(fields: [attribute_value_id], references: [id], onDelete: Cascade)

  @@id([variant_id, attribute_value_id])
  @@index([variant_id])
  @@index([attribute_value_id])
}

/// 2. Category (Hierarchical grouping)
model Category {
  id              String     @id @default(uuid())
  name            String     @unique
  parent_id       String?
  parent          Category?  @relation("CategoryHierarchy", fields: [parent_id], references: [id], onDelete: Restrict)
  children        Category[] @relation("CategoryHierarchy")

  products        Product[]
  created_at      DateTime   @default(now())
  updated_at      DateTime   @updatedAt
  deleted_at      DateTime?

  @@index([parent_id])
}

/// 3. Stock / Inventory Item (Tracks quantities per variant per location)
model StockItem {
  variant_id       String
  location_id      String
  quantity_on_hand Float      @default(0.0) // Float allows fractional physical counts
  reorder_level    Float      @default(0.0) // Threshold to alert for restock
  reserved_stock   Float      @default(0.0) // Committed to sales/deliveries but not yet shipped

  created_at       DateTime   @default(now())
  updated_at       DateTime   @updatedAt
  deleted_at       DateTime?

  // Relationships
  variant          ProductVariant @relation(fields: [variant_id], references: [id], onDelete: Cascade)
  location         Location       @relation(fields: [location_id], references: [id], onDelete: Cascade)

  // Composite Primary Key: A unique record is defined by Variant at a specific Location
  @@id([variant_id, location_id])
  @@index([variant_id])
  @@index([location_id])
}

/// 4. Location (Stores or warehouses)
model Location {
  id             String          @id @default(uuid())
  name           String          @unique
  address        String?
  is_warehouse   Boolean         @default(false)
  created_at     DateTime        @default(now())
  updated_at     DateTime        @updatedAt
  deleted_at     DateTime?

  // Relationships
  stocks         StockItem[]
  movements      StockMovement[]
  transfers_from StockTransfer[] @relation("TransfersFrom")
  transfers_to   StockTransfer[] @relation("TransfersTo")
}

/// 5. Supplier (Vendor)
model Supplier {
  id             String          @id @default(uuid())
  name           String          @unique
  contact_name   String?
  email          String?
  phone          String?
  address        String?
  payment_terms  String?         // e.g. "Net 30", "COD"
  lead_time_days Int?            // Average replenishment time
  created_at     DateTime        @default(now())
  updated_at     DateTime        @updatedAt
  deleted_at     DateTime?

  // Relationships
  purchase_orders PurchaseOrder[]
}

/// 6. Purchase Order (Procurement header)
model PurchaseOrder {
  id              String              @id @default(uuid())
  order_number    String              // Business uniqueness validated at app-level (or via partial DB index)
  order_date      DateTime            @default(now())
  expected_date   DateTime?
  status          String              @default("PENDING") // Valid values: PENDING, ORDERED, PARTIAL, RECEIVED, CANCELLED
  total_cost      Int                 @default(0)         // Stored as integer (cents)
  created_at      DateTime            @default(now())
  updated_at      DateTime            @updatedAt
  deleted_at      DateTime?

  // Relationships
  supplier_id     String
  supplier        Supplier            @relation(fields: [supplier_id], references: [id])
  items           PurchaseOrderItem[]
  stock_movements StockMovement[]     // Logs of when stock is received from this PO

  @@index([supplier_id])
  @@index([order_number])
}

/// 7. Purchase Order Item (Procurement lines linked to variants)
model PurchaseOrderItem {
  id                String         @id @default(uuid())
  quantity_ordered  Float
  quantity_received Float          @default(0.0)
  unit_cost         Int            // Stored as integer (cents)
  total_cost        Int            // Stored as integer (cents) (Prefereably matches quantity_ordered * unit_cost)
  created_at        DateTime       @default(now())
  updated_at        DateTime       @updatedAt
  deleted_at        DateTime?

  // Relationships
  purchase_order_id String
  purchase_order    PurchaseOrder  @relation(fields: [purchase_order_id], references: [id], onDelete: Cascade)
  variant_id        String
  variant           ProductVariant @relation(fields: [variant_id], references: [id])

  @@index([purchase_order_id])
  @@index([variant_id])
}

/// 8. Stock Movement (Central transactions/audit trail linked to variants)
model StockMovement {
  id                String         @id @default(uuid())
  type              String         // Valid values: SALE, PURCHASE, RETURN, ADJUSTMENT, TRANSFER_IN, TRANSFER_OUT
  quantity_change   Float          // Positive for additions, negative for reductions
  reference_id      String?        // Points to contextual operations (SaleId, TransferId, AdjustmentId)
  timestamp         DateTime       @default(now())
  user_id           String?        // Links to User model who initiated it (string representation)
  created_at        DateTime       @default(now())
  updated_at        DateTime       @updatedAt
  deleted_at        DateTime?

  // Relationships
  variant_id        String
  variant           ProductVariant @relation(fields: [variant_id], references: [id])
  location_id       String
  location          Location       @relation(fields: [location_id], references: [id])

  // Specific relationship block for PO physical receptions
  purchase_order_id String?
  purchase_order    PurchaseOrder? @relation(fields: [purchase_order_id], references: [id])

  @@index([variant_id])
  @@index([location_id])
  @@index([timestamp])
  @@index([reference_id])
}

/// 9. Stock Adjustment (Manual stock overrides linked to variants)
model StockAdjustment {
  id              String         @id @default(uuid())
  quantity_change Float
  reason          String         // E.g. "SPOILAGE", "THEFT", "COUNT_DISCREPANCY"
  approved_by     String?        // References approving manager
  timestamp       DateTime       @default(now())
  created_at      DateTime       @default(now())
  updated_at      DateTime       @updatedAt
  deleted_at      DateTime?

  // Relationships
  variant_id      String
  variant         ProductVariant @relation(fields: [variant_id], references: [id])
  location_id     String         // Links to location where change happened

  @@index([variant_id])
  @@index([location_id])
}

/// 10. Stock Transfer (Inter-location transfer documentation)
model StockTransfer {
  id              String              @id @default(uuid())
  transfer_number String              // Business uniqueness validated at app-level (or via partial DB index)
  status          String              @default("PENDING") // Valid values: PENDING, IN_TRANSIT, COMPLETED, CANCELLED
  created_at      DateTime            @default(now())
  updated_at      DateTime            @updatedAt
  deleted_at      DateTime?

  // Relationships
  from_location_id String
  from_location   Location            @relation("TransfersFrom", fields: [from_location_id], references: [id])
  to_location_id   String
  to_location     Location            @relation("TransfersTo", fields: [to_location_id], references: [id])
  items           StockTransferItem[]

  @@index([from_location_id])
  @@index([to_location_id])
  @@index([transfer_number])
}

/// 10b. Stock Transfer Item (Inter-location transfer items linked to variants)
model StockTransferItem {
  id              String         @id @default(uuid())
  quantity        Float
  created_at      DateTime       @default(now())
  updated_at      DateTime       @updatedAt
  deleted_at      DateTime?

  // Relationships
  transfer_id     String
  transfer        StockTransfer  @relation(fields: [transfer_id], references: [id], onDelete: Cascade)
  variant_id      String
  variant         ProductVariant @relation(fields: [variant_id], references: [id])

  @@index([transfer_id])
  @@index([variant_id])
}

/// 11. Barcode / SKU Mapping (Multiple barcodes mapped to one variant)
model BarcodeMapping {
  id         String         @id @default(uuid()) // UUID PK to support soft-deleting individual mapping records safely
  barcode    String         // Scanned barcode string, uniqueness validated at app-level (or partial DB index)
  created_at DateTime       @default(now())
  updated_at DateTime       @updatedAt
  deleted_at DateTime?

  // Relationships
  variant_id String
  variant    ProductVariant @relation(fields: [variant_id], references: [id], onDelete: Cascade)

  @@index([barcode])
  @@index([variant_id])
}
