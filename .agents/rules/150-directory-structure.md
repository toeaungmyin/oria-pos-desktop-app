---
trigger: always_on
---

---

name: Directory Structure & File Architecture
description: Strict governance for the placement of Electron host files, React view layers, shared IPC contracts, and vertical feature slices.
activation: Always On

---

## Core Goal

Maintain the architectural separation between the Node.js Host (`src/main/`), the secure bridge (`src/preload/`), the UI Presentation layer (`src/renderer/`), and the compile-time common files (`src/shared/`).

---

## 1. Top-Level Folder Map

All generated or refactored files MUST reside strictly within this architectural tree:

```text
src/
├── main/                   # Node.js Host Process (Core systems, DB access, IPC listeners)
│   ├── core/               # Domain-agnostic application infrastructure & utility configurations
│   ├── modules/            # Vertical feature slices handling backend business logic
│   └── seed/               # Database seeder coordination engines
├── preload/                # Secure IPC pipeline bridge & runtime context isolation layers
├── renderer/               # React UI Presentation Layer
│   └── src/
│       ├── assets/         # CSS styles and global design assets
│       ├── components/     # UI primitives, shared layouts, and domain feature components
│       ├── hooks/          # Global application lifecycle hooks
│       ├── lib/            # Shared front-end configurations and core helper utilities
│       ├── routes/         # TanStack file-based type-safe application routes
│       └── stores/         # Global Zustand state stores
└── shared/                 # Pure compilation-level shared layer (Contracts, DTOs, Zod schemas)
```
