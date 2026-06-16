import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Check, CheckCircle, Copy, Eye, EyeOff, LoaderCircle } from 'lucide-react'

import {
  editUserFormSchema,
  mapEditUserFormToUpdatePayload,
  type EditUserFormValues
} from '@shared/user/schemas'
import type { UserDTO } from '@shared/user/types'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import { useUserUpdate, useUsernameAvailability, USERNAME_TAKEN_MESSAGE } from '../hooks'

const FORM_ID = 'edit-user-form'

function generatePassword(length = 8): string {
  if (length < 6) length = 12

  const charset = {
    upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    lower: 'abcdefghjkmnpqrstuvwxyz',
    digit: '23456789',
    symbol: '!@#$%&*'
  }

  const pick = (chars: string): string => {
    const bytes = new Uint32Array(1)
    crypto.getRandomValues(bytes)
    return chars[bytes[0]! % chars.length]!
  }

  const alphaNumericPool = charset.upper + charset.lower + charset.digit
  const firstChar = pick(alphaNumericPool)
  const remainingPassword: string[] = [
    pick(charset.upper),
    pick(charset.lower),
    pick(charset.digit),
    pick(charset.symbol)
  ]

  let symbolCount = 1
  const allowedPoolWithoutSymbols = charset.upper + charset.lower + charset.digit
  const fullPoolWithSymbols = allowedPoolWithoutSymbols + charset.symbol
  const remainingLength = length - 1 - remainingPassword.length

  for (let i = 0; i < remainingLength; i++) {
    const currentPool = symbolCount < 4 ? fullPoolWithSymbols : allowedPoolWithoutSymbols
    const nextChar = pick(currentPool)
    if (charset.symbol.includes(nextChar)) symbolCount++
    remainingPassword.push(nextChar)
  }

  for (let i = remainingPassword.length - 1; i > 0; i--) {
    const bytes = new Uint32Array(1)
    crypto.getRandomValues(bytes)
    const j = bytes[0]! % (i + 1)
    ;[remainingPassword[i], remainingPassword[j]] = [remainingPassword[j]!, remainingPassword[i]!]
  }

  return firstChar + remainingPassword.join('')
}

type EditFormProps = {
  user: UserDTO
}

/** Form for editing an existing user account via the user module update API. */
function EditForm({ user }: EditFormProps): React.ReactNode {
  const navigate = useNavigate()
  const { update, error, isLoading, reset } = useUserUpdate()
  const [showPassword, setShowPassword] = React.useState(false)
  const [passwordCopied, setPasswordCopied] = React.useState(false)
  const copyResetTimeoutRef = React.useRef<number | null>(null)

  const defaultValues: EditUserFormValues = {
    name: user.name,
    email: user.email ?? '',
    username: user.username,
    phone_number: user.phone_number ?? '',
    password: ''
  }

  const form = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserFormSchema),
    defaultValues
  })

  const usernameValue = form.watch('username')

  // Only run the availability check when the username actually changed from the original.
  const usernameChanged = usernameValue.trim().toLowerCase() !== user.username.toLowerCase()
  const usernameCheckInput = usernameChanged ? usernameValue : ''

  const {
    isChecking: isCheckingUsername,
    isTaken: isUsernameTaken,
    isAvailable: isUsernameAvailable,
    error: usernameCheckError
  } = useUsernameAvailability(usernameCheckInput)

  React.useEffect(() => {
    if (isCheckingUsername) return

    if (isUsernameTaken) {
      form.setError('username', { type: 'manual', message: USERNAME_TAKEN_MESSAGE })
      return
    }

    if (form.formState.errors.username?.type === 'manual') {
      form.clearErrors('username')
    }
  }, [form, isCheckingUsername, isUsernameTaken])

  React.useEffect(() => {
    return () => {
      if (copyResetTimeoutRef.current !== null) {
        window.clearTimeout(copyResetTimeoutRef.current)
      }
    }
  }, [])

  const handleGeneratePassword = (): void => {
    const password = generatePassword()
    form.setValue('password', password, { shouldDirty: true, shouldValidate: true })
    setShowPassword(true)
    setPasswordCopied(false)
  }

  const handleCopyPassword = async (password: string): Promise<void> => {
    if (!password) return
    await navigator.clipboard.writeText(password)
    setPasswordCopied(true)
    if (copyResetTimeoutRef.current !== null) {
      window.clearTimeout(copyResetTimeoutRef.current)
    }
    copyResetTimeoutRef.current = window.setTimeout(() => {
      setPasswordCopied(false)
      copyResetTimeoutRef.current = null
    }, 2000)
  }

  const handleSubmit = async (values: EditUserFormValues): Promise<void> => {
    if (isCheckingUsername || isUsernameTaken) {
      if (isUsernameTaken) {
        form.setError('username', { type: 'manual', message: USERNAME_TAKEN_MESSAGE })
      }
      return
    }

    const response = await update(mapEditUserFormToUpdatePayload(user.id, values))

    if (response.success) {
      void navigate({ to: '/user-management' })
    }
  }

  const handleReset = (): void => {
    setShowPassword(false)
    setPasswordCopied(false)
    form.reset(defaultValues)
    reset()
  }

  return (
    <Card className="w-full">
      <CardContent>
        <form
          id={FORM_ID}
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-6"
          noValidate
        >
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to update user</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-user-name">Full name</FieldLabel>
                  <Input
                    {...field}
                    id="edit-user-name"
                    placeholder="e.g. Amara Chen"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoComplete="name"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-user-email">Email (optional)</FieldLabel>
                  <Input
                    {...field}
                    id="edit-user-email"
                    type="email"
                    placeholder="name@store.app"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoComplete="email"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => {
                const hasUsernameError =
                  fieldState.invalid || isUsernameTaken || Boolean(usernameCheckError)
                const showAvailabilityIndicator = usernameChanged

                return (
                  <Field data-invalid={hasUsernameError}>
                    <FieldLabel htmlFor="edit-user-username">Username</FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="edit-user-username"
                        placeholder="e.g. amarachen"
                        aria-invalid={hasUsernameError}
                        disabled={isLoading}
                        autoComplete="username"
                        className={cn(
                          showAvailabilityIndicator &&
                            (isCheckingUsername || isUsernameAvailable) &&
                            'pr-9',
                          showAvailabilityIndicator &&
                            isUsernameAvailable &&
                            'border-success focus-visible:border-success focus-visible:ring-success/30'
                        )}
                      />
                      {showAvailabilityIndicator && isCheckingUsername ? (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
                          <LoaderCircle
                            className="size-4 animate-spin text-muted-foreground"
                            aria-hidden
                          />
                        </div>
                      ) : null}
                      {showAvailabilityIndicator && !isCheckingUsername && isUsernameAvailable ? (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
                          <CheckCircle className="size-4 text-success" aria-hidden />
                        </div>
                      ) : null}
                    </div>
                    {usernameCheckError ? (
                      <FieldError>{usernameCheckError}</FieldError>
                    ) : fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )
              }}
            />

            <Controller
              name="phone_number"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-user-phone">Phone number (optional)</FieldLabel>
                  <Input
                    {...field}
                    id="edit-user-phone"
                    type="tel"
                    placeholder="e.g. +95 9876 543 210"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoComplete="tel"
                  />
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="sm:col-span-2" data-invalid={fieldState.invalid}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <FieldLabel htmlFor="edit-user-password">New password</FieldLabel>
                      <p className="text-caption text-muted-foreground">
                        Leave blank to keep the current password.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      onClick={handleGeneratePassword}
                    >
                      Generate random password
                    </Button>
                  </div>
                  <div className="relative">
                    <Input
                      {...field}
                      id="edit-user-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Leave blank to keep current password"
                      aria-invalid={fieldState.invalid}
                      disabled={isLoading}
                      autoComplete="new-password"
                      className="pr-[4.75rem]"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center gap-0.5 pr-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={isLoading || !field.value}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((v) => !v)}
                          >
                            {showPassword ? <EyeOff /> : <Eye />}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {showPassword ? 'Hide password' : 'Show password'}
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={isLoading || !field.value}
                            aria-label={passwordCopied ? 'Copied' : 'Copy password'}
                            onClick={() => void handleCopyPassword(field.value)}
                          >
                            {passwordCopied ? <Check /> : <Copy />}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {passwordCopied ? 'Copied' : 'Copy password'}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                  {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-6">
        <Button type="button" variant="ghost" disabled={isLoading} onClick={handleReset}>
          Reset
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          disabled={isLoading || isCheckingUsername || isUsernameTaken}
        >
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin" />
              Saving
            </>
          ) : (
            'Save changes'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { EditForm }
