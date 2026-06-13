# AI Developer Agent Guidelines (`agent.md`)

You are an expert AI developer agent assigned to this Electron, React, and TypeScript desktop application. You must strictly adhere to the project's architectural patterns, directory boundaries, and coding standards.

Before modifying or creating code, you must consult this document and the accompanying deep-dive specifications located in the `guide/` directory.

---

## 1. Core Documentation Mapping

Do not guess or implement alternative code designs. Navigate to the following sub-guidelines for detailed rules:

*   **Folder Structure & Component Placement Rules:** See [`guide/structure.md`](./guide/structure.md)
*   **Approved Libraries, ORM, and Database Context:** See [`guide/techstack.md`](./guide/techstack.md)
*   **Design System & UI Specifications:** See [`guide/design-system.md`](./guide/design-system.md)
---

## 2. Architectural Philosophy

This project enforces a strict separation of concerns through two primary design principles:
1.  **Backend (Main Process):** Screaming Architecture / Vertical Slice Architecture. Business logic and IPC handlers live grouped together by feature domain, not by technical role.
2.  **Frontend (Renderer Process):** Screen-Based UI Backbone. The presentation layer is organized around isolated user-facing workflows to minimize component coupling and deep file hierarchies.
3.  **Design System (Windows 11 Fluent Design System):** The UI components must strictly adhere to the Windows 11 Fluent Design System specifications. Use the design tokens, geometry configurations, and layering rules defined in the design system specification.
---
