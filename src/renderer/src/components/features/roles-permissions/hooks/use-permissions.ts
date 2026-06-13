import { useCallback, useEffect, useState } from 'react'

import type { PermissionDTO } from '@shared/permission/types'

export function usePermissions(): {
  permissions: PermissionDTO[]
  error: string | null
  isLoading: boolean
  refresh: () => Promise<void>
} {
  const [permissions, setPermissions] = useState<PermissionDTO[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      if (!window.api?.permission?.index) {
        setError('Permission API is unavailable. Restart the app to reload the preload bridge.')
        setPermissions([])
        return
      }

      const response = await window.api.permission.index()

      if (response.success) {
        setPermissions(response.data)
      } else {
        setError(response.error)
        setPermissions([])
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'An unexpected error occurred while loading permissions.'
      )
      setPermissions([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { permissions, error, isLoading, refresh }
}
