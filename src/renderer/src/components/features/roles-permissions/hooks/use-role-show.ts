import { useCallback, useEffect, useState } from 'react'

import type { RoleDTO } from '@shared/role/types'

export function useRoleShow(id: string): {
  role: RoleDTO | null
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const [role, setRole] = useState<RoleDTO | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.role?.show) {
        setError('Role API is unavailable. Restart the app to reload the preload bridge.')
        setRole(null)
        return
      }

      const response = await window.api.role.show({ id })

      if (response.success) {
        setRole(response.data)
      } else {
        setError(response.error)
        setRole(null)
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'An unexpected error occurred while loading the role.'
      )
      setRole(null)
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { role, error, isLoading, refresh }
}
