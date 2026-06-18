import { useCallback, useEffect, useState } from 'react'

import type { RoleDTO } from '@shared/role/types'

export function useRoles(): {
  roles: RoleDTO[]
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const [roles, setRoles] = useState<RoleDTO[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.role?.index) {
        setError('Role API is unavailable. Restart the app to reload the preload bridge.')
        setRoles([])
        return
      }

      const response = await window.api.role.index()

      if (response.success) {
        setRoles(response.data)
      } else {
        setError(response.error)
        setRoles([])
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'An unexpected error occurred while loading roles.'
      )
      setRoles([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { roles, error, isLoading, refresh }
}
