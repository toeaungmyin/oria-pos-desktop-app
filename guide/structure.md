root/
├── src/
│   ├── main/                           # Node.js App Core (The Host)
│   │   ├── core/                       # Platform Engine (Domain-Agnostic)
│   │   │   ├── DatabaseEngine.ts       # SQLite connection, pooling, dynamic migrations
│   │   │   ├── IpcRouter.ts            # Dynamic IPC handler registration mapping
│   │   │   └── ModuleRegistry.ts       # Discovery engine for backend app modules
│   │   │
│   │   ├── modules/                    # Plug-and-Play Application Modules (Vertical Slices)
│   │   │   ├── core-auth/              # System authentication module
│   │   │   │   ├── auth.ipc.ts         # Channel mappings
│   │   │   │   └── auth.service.ts     # Pure business logic / DB interactions
│   │   │   │
│   │   │   └── [features]/             # Drop-in extension modules (e.g., sales, inventory)
│   │   │       ├── [features].ipc.ts   # Feature IPC listeners
│   │   │       └── [features].service.ts # Feature domain & database logic
│   │   │
│   │   ├── main.ts                     # Main window manager & host lifecycle
│   │   └── preload.ts                  # Secure dynamic IPC pipeline bridge
│   │
│   ├── renderer/                       # React UI (The Presentation Layer)
│   │   ├── src/
│   │   │   ├── assets/                 # Global design assets
│   │   │   │   └── main.css            # Main application tailwind/global styles
│   │   │   │
│   │   │   ├── components/             # Atomic UI Design Tokens & Shared Layouts
│   │   │   │   ├── ui/                 # Shadcn/Radix primitive primitives
│   │   │   │   │   ├── badge.tsx
│   │   │   │   │   └── button.tsx
│   │   │   │   └── Versions.tsx        # System diagnostic runtime info component
│   │   │   │
│   │   │   ├── context/                # Global platform state (Theme, Global Notifications)
│   │   │   ├── lib/
│   │   │   │   └── utils.ts            # Tailwind merge and global style utilities
│   │   │   │
│   │   │   ├── routes/                 # Tanstack file base routes
│   │   │   │
│   │   │   ├── App.tsx                 # Standard Shell layout (Sidebar/TopNav + View Switcher)
│   │   │   ├── env.d.ts                # Renderer process environment & context isolation definitions
│   │   │   └── main.tsx                # React bootstrap entry point
│   │   └── index.html
│   │
│   └── shared/                         # Pure compilation-level shared layer
│       └── types.ts                    # Strict DTO definitions and IPC contract signatures
