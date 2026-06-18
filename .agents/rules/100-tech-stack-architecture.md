---
trigger: always_on
---

---

name: Tech Stack & Architecture Blueprint
description: Enforces the Electron, React 19, Tailwind v4, and Prisma/SQLite active workspace dependencies and layer separations.
activation: Always On

---

## Core Goal

Ensure all newly generated features, refactored backend logic, and client interfaces strictly align with the installed dependencies and multi-layer desktop architecture.

## 1. Approved Dependency Lock

The agent MUST restrict library usage strictly to the packages currently verified in the project workspace. Do not suggest alternatives outside of this manifest:

### Core Frameworks & Runtime

- **Desktop Host**: Electron (v39) & `electron-vite` (v6 beta) build toolchain
- **Frontend View**: React (v19) & TypeScript (v5)
- **Styling Engine**: Tailwind CSS (v4) with `@tailwindcss/vite` configuration

### Core Architecture Libraries

- **Navigation & Routing**: TanStack Router (`@tanstack/react-router`) with type-safe file-based router plugins
- **State Management**: Zustand (v5)
- **Database & ORM**: Prisma ORM (v7) utilizing `better-sqlite3` and `@prisma/adapter-better-sqlite3`
- **Form & Validation**: React Hook Form (v7) backed by Zod (v4) validation schemas

### UI Component Primitives

- **Component Framework**: `shadcn` (v4) CLI and primitives built over Radix UI
- **Styling Utilities**: `clsx`, `tailwind-merge`, and `class-variance-authority` (CVA)
- **Icons**: `lucide-react`

## 2. Layered Architecture Requirements

When implementing functional features, structural boundaries must be strictly isolated into their designated architectural planes:

| Layer                   | Architecture Specification & Code Location                                                                   |
| :---------------------- | :----------------------------------------------------------------------------------------------------------- |
| **Presentation**        | React + shadcn/ui components + Tailwind utility classes inside `src/renderer/`                               |
| **Navigation**          | Strictly file-based routing managed via TanStack Router in `src/renderer/src/routes/`                        |
| **State**               | Lightweight global or feature-centric slices handled by Zustand stores                                       |
| **Business Logic**      | Feature Services processing domain logic isolated from UI layouts                                            |
| **Data Access**         | Repository Pattern interacting through Prisma client queries                                                 |
| **Database & Storage**  | Local SQLite storage managed cleanly by Prisma migrations (`schema.prisma`)                                  |
| **Desktop Integration** | Main-to-Renderer IPC contracts established in `src/shared/` and exposed via Electron Preload `contextBridge` |

## 3. Strict Development Guardrails

- **Database Constraints**: Never attempt to write direct raw SQL or look for Drizzle files. All data interactions must leverage the instantiated Prisma client instance.
- **React 19 Compatibility**: Ensure any third-party patterns or code syntax patterns conform natively to React 19 standards.
- **Tailwind v4 Handling**: Use modern Tailwind v4 compilation paradigms. Do not create separate, unmanaged CSS asset layers unless modifying the root `main.css`.
- **Type Safety**: Maintain end-to-end typing. If a data model is added or changed, update the shared contracts within `src/shared/types.ts` before creating IPC handlers.
