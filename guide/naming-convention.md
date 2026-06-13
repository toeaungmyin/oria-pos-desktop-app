# File & Component Naming Convention

This project follows a feature-based architecture using Electron, React, TypeScript, Tailwind CSS, and shadcn/ui.

## General Principles

* Use lowercase kebab-case for all file and folder names.
* Use PascalCase for React component names.
* Use folders as the primary namespace.
* Avoid repeating folder names in file names.
* Prefer short, descriptive names.
* Use barrel exports (`index.ts`) for public module APIs.

---

# Folder Naming

Use kebab-case.

```text
features/
layout/
components/
hooks/
services/
stores/
routes/
lib/
```

Examples:

```text
staff-management/
product-catalog/
order-history/
```

---

# React Component Files

Use kebab-case.

```text
app.tsx
search.tsx
user-menu.tsx
nav-item.tsx
product-card.tsx
order-summary.tsx
```

Component names use PascalCase.

```tsx
export function AppHeader() {}

export function HeaderSearch() {}

export function ProductCard() {}
```

---

# Feature Module Structure

Use folders as namespaces.

```text
features/
└── product/
    ├── components/
    │   ├── card.tsx
    │   ├── form.tsx
    │   ├── dialog.tsx
    │   └── index.ts
    ├── hooks/
    ├── services/
    └── types.ts
```

Avoid:

```text
product-card.tsx
product-form.tsx
product-dialog.tsx
```

inside the product module because the folder already provides the namespace.

---

# Layout Components

```text
components/
└── layout/
    ├── app-shell/
    │   ├── app.tsx
    │   └── index.ts
    │
    ├── header/
    │   ├── app.tsx
    │   ├── search.tsx
    │   ├── actions.tsx
    │   ├── notification.tsx
    │   ├── user-menu.tsx
    │   └── index.ts
    │
    ├── sidebar/
    │   ├── app.tsx
    │   ├── nav.tsx
    │   ├── nav-item.tsx
    │   ├── nav-group.tsx
    │   └── index.ts
    │
    └── index.ts
```

React component names:

```tsx
AppShell
AppHeader
HeaderSearch
HeaderUserMenu
AppSidebar
SidebarNav
SidebarNavItem
```

---

# Route Files

Use kebab-case.

```text
dashboard.tsx
products.tsx
orders.tsx
settings.tsx
staff-management.tsx
```

Avoid:

```text
Dashboard.tsx
ProductsPage.tsx
```

The routing folder already provides context.

---

# Hooks

Prefix with `use`.

```text
use-auth.ts
use-products.ts
use-orders.ts
```

Examples:

```tsx
export function useAuth() {}
export function useProducts() {}
```

---

# Services

Use noun-based names.

```text
auth-service.ts
product-service.ts
order-service.ts
staff-service.ts
```

Avoid:

```text
auth.ts
product-api.ts
```

unless the file specifically contains API logic.

---

# Store Files

```text
auth-store.ts
product-store.ts
order-store.ts
```

Examples:

```tsx
useAuthStore()
useProductStore()
```

---

# Types

Module-local types:

```text
types.ts
```

Shared types:

```text
product.ts
order.ts
staff.ts
```

Examples:

```text
types/
├── product.ts
├── order.ts
└── staff.ts
```

---

# Constants

```text
constants.ts
```

or

```text
product-constants.ts
auth-constants.ts
```

for shared modules.

---

# Barrel Exports

Every public module should expose an index file.

```text
header/
├── app.tsx
├── search.tsx
├── user-menu.tsx
└── index.ts
```

Example:

```ts
export * from './app';
export * from './search';
export * from './user-menu';
```

---

# Naming Rules Summary

## Files

```text
kebab-case
```

Examples:

```text
app.tsx
user-menu.tsx
product-service.ts
use-auth.ts
auth-store.ts
```

## Folders

```text
kebab-case
```

Examples:

```text
staff-management
product-catalog
app-shell
```

## React Components

```text
PascalCase
```

Examples:

```tsx
AppShell
AppHeader
SidebarNav
ProductCard
OrderSummary
```

## Hooks

```text
useXxx
```

Examples:

```tsx
useAuth
useProducts
useOrders
```

## Stores

```text
useXxxStore
```

Examples:

```tsx
useAuthStore
useProductStore
```
