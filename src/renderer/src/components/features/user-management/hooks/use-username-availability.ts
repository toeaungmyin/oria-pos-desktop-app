import { useEffect, useState } from 'react'

import { usernameFieldSchema } from '@shared/user/schemas'

const DEBOUNCE_MS = 1000
export const USERNAME_TAKEN_MESSAGE = 'This username is already taken.'

type UseUsernameAvailabilityState = {
  isChecking: boolean
  isTaken: boolean
  isAvailable: boolean
  error: string | null
}

/** Debounced username availability check against the user store API. */
export function useUsernameAvailability(username: string): UseUsernameAvailabilityState {
  const [state, setState] = useState<UseUsernameAvailabilityState>({
    isChecking: false,
    isTaken: false,
    isAvailable: false,
    error: null
  })

  useEffect(() => {
    const trimmed = username.trim()
    const isValidFormat = usernameFieldSchema.safeParse(trimmed).success

    if (!isValidFormat) {
      setState({ isChecking: false, isTaken: false, isAvailable: false, error: null })
      return
    }

    setState((prev) => ({ ...prev, isChecking: true, isAvailable: false, error: null }))

    let cancelled = false

    const timeoutId = window.setTimeout(() => {
      void (async () => {
        try {
          if (!window.api?.user?.checkUsername) {
            if (cancelled) return
            setState({
              isChecking: false,
              isTaken: false,
              isAvailable: false,
              error:
                'Username check is unavailable. Restart the app to reload the preload bridge (window.api.user.checkUsername).'
            })
            return
          }

          const response = await window.api.user.checkUsername({ username: trimmed })

          if (cancelled || trimmed !== username.trim()) {
            return
          }

          if (response.success) {
            setState({
              isChecking: false,
              isTaken: !response.data.available,
              isAvailable: response.data.available,
              error: null
            })
            return
          }

          setState({
            isChecking: false,
            isTaken: false,
            isAvailable: false,
            error: response.error
          })
        } catch (error) {
          if (cancelled || trimmed !== username.trim()) {
            return
          }

          const message =
            error instanceof Error
              ? error.message
              : 'An unexpected error occurred while checking the username.'
          setState({
            isChecking: false,
            isTaken: false,
            isAvailable: false,
            error: message
          })
        }
      })()
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [username])

  return state
}
