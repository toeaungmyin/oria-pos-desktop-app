import * as React from 'react'
import { createRootRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { LoaderCircle } from 'lucide-react'

import { useAuthStore } from '@/stores/auth-store'
import { useSettingsStore } from '@/stores/settings-store'
import { Toaster } from '@/components/ui/sonner'

/** Routes reachable without an authenticated session. */
const PUBLIC_ROUTES = new Set<string>(['/login'])

function FullScreenLoader(): React.ReactNode {
  return (
    <div className="flex min-h-screen items-center justify-center fluent-mica">
      <LoaderCircle className="size-6 animate-spin text-muted-foreground" aria-label="Loading" />
    </div>
  )
}

/**
 * Authentication boundary for the entire app. Validates the persisted session
 * once on load, redirects unauthenticated users to `/login`, and keeps
 * authenticated users out of the login route.
 */
function AuthGate({ children }: { children: React.ReactNode }): React.ReactNode {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const status = useAuthStore((state) => state.status)
  const bootstrap = useAuthStore((state) => state.bootstrap)
  const bootstrapSettings = useSettingsStore((state) => state.bootstrap)

  const isPublicRoute = PUBLIC_ROUTES.has(pathname)
  const isAuthenticated = status === 'authenticated'
  const isResolving = status === 'idle' || status === 'loading'

  React.useEffect(() => {
    if (status === 'idle') {
      void bootstrap()
      void bootstrapSettings()
    }
  }, [status, bootstrap, bootstrapSettings])


  React.useEffect(() => {
    if (isResolving) {
      return
    }

    if (!isAuthenticated && !isPublicRoute) {
      void navigate({ to: '/login' })
    } else if (isAuthenticated && isPublicRoute) {
      void navigate({ to: '/' })
    }
  }, [isResolving, isAuthenticated, isPublicRoute, navigate])

  // Block rendering while resolving the session or while a redirect is pending,
  // so protected content never flashes for unauthenticated users.
  if (isResolving) {
    return <FullScreenLoader />
  }

  if (!isAuthenticated && !isPublicRoute) {
    return <FullScreenLoader />
  }

  if (isAuthenticated && isPublicRoute) {
    return <FullScreenLoader />
  }

  return children
}

const RootLayout = (): React.ReactNode => {
  return (
    <>
      <AuthGate>
        <Outlet />
      </AuthGate>
      <Toaster position="top-right" />
      <TanStackRouterDevtools initialIsOpen={false} position="bottom-right" />
    </>
  )
}

export const Route = createRootRoute({ component: RootLayout })
