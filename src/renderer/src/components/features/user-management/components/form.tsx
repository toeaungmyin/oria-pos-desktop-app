import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Check, CheckCircle, Copy, Eye, EyeOff, LoaderCircle } from 'lucide-react'

import {
  createUserFormSchema,
  mapCreateUserFormToStorePayload,
  type CreateUserFormValues
} from '@shared/user/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter
} from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import { useUserStore, useUsernameAvailability, USERNAME_TAKEN_MESSAGE } from '../hooks'

const FORM_ID = 'create-user-form'

const defaultValues: CreateUserFormValues = {
  name: '',
  email: '',
  username: '',
  phone_number: '',
  password: ''
}

function generateUsernameFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join('')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/[._-]+/g, '.')
    .replace(/^\.|\.$/g, '')
    .slice(0, 32)
}

function generatePassword(length = 8): string {
  // Ensure length is reasonable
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

  // 1. Force the first character to be an alphanumeric character for readability/typing ease
  const alphaNumericPool = charset.upper + charset.lower + charset.digit
  const firstChar = pick(alphaNumericPool)

  // 2. Guarantee the baseline requirements for the remaining characters
  const remainingPassword: string[] = [
    pick(charset.upper),
    pick(charset.lower),
    pick(charset.digit),
    pick(charset.symbol) // Guarantees at least 1 symbol
  ]

  // 3. Fill the rest of the slots
  // We track the symbol count to ensure we never exceed 4 special characters total.
  let symbolCount = 1
  const allowedPoolWithoutSymbols = charset.upper + charset.lower + charset.digit
  const fullPoolWithSymbols = allowedPoolWithoutSymbols + charset.symbol

  const remainingLength = length - 1 - remainingPassword.length // total minus firstChar minus baseline

  for (let i = 0; i < remainingLength; i++) {
    // If we already hit 4 symbols, pool is restricted to just letters and numbers
    const currentPool = symbolCount < 4 ? fullPoolWithSymbols : allowedPoolWithoutSymbols
    const nextChar = pick(currentPool)

    if (charset.symbol.includes(nextChar)) {
      symbolCount++
    }
    remainingPassword.push(nextChar)
  }

  // 4. Shuffle only the remaining pool (Fisher-Yates) so the first character stays put
  for (let i = remainingPassword.length - 1; i > 0; i--) {
    const bytes = new Uint32Array(1)
    crypto.getRandomValues(bytes)
    const j = bytes[0]! % (i + 1)
    ;[remainingPassword[i], remainingPassword[j]] = [remainingPassword[j]!, remainingPassword[i]!]
  }

  // 5. Combine the guaranteed start character with the shuffled body
  return firstChar + remainingPassword.join('')
}

/** Form for creating a new user account via the user module store API. */
function CreateForm(): React.ReactNode {
  const navigate = useNavigate()
  const { store, error, isLoading, reset } = useUserStore()
  const usernameManuallyEdited = React.useRef(false)
  const [showPassword, setShowPassword] = React.useState(false)
  const [passwordCopied, setPasswordCopied] = React.useState(false)
  const copyResetTimeoutRef = React.useRef<number | null>(null)

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues
  })

  const usernameValue = form.watch('username')
  const {
    isChecking: isCheckingUsername,
    isTaken: isUsernameTaken,
    isAvailable: isUsernameAvailable,
    error: usernameCheckError
  } = useUsernameAvailability(usernameValue)

  React.useEffect(() => {
    if (isCheckingUsername) {
      return
    }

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
    if (!password) {
      return
    }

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

  const handleSubmit = async (values: CreateUserFormValues): Promise<void> => {
    if (isCheckingUsername || isUsernameTaken) {
      if (isUsernameTaken) {
        form.setError('username', { type: 'manual', message: USERNAME_TAKEN_MESSAGE })
      }
      return
    }

    const response = await store(mapCreateUserFormToStorePayload(values))

    if (response.success) {
      navigate({ to: '/user-management' })
    }
  }

  const handleClear = (): void => {
    usernameManuallyEdited.current = false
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
              <AlertTitle>Unable to create user</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="user-name">Full Name</FieldLabel>
                  <Input
                    {...field}
                    id="user-name"
                    placeholder="e.g. Amara Chen"
                    aria-invalid={fieldState.invalid}
                    disabled={isLoading}
                    autoComplete="name"
                    onChange={(event) => {
                      field.onChange(event)

                      if (!usernameManuallyEdited.current) {
                        form.setValue('username', generateUsernameFromName(event.target.value), {
                          shouldDirty: true,
                          shouldValidate: true
                        })
                      }
                    }}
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
                  <FieldLabel htmlFor="user-email">Email (optional)</FieldLabel>
                  <Input
                    {...field}
                    id="user-email"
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

                return (
                  <Field data-invalid={hasUsernameError}>
                    <FieldLabel htmlFor="user-username">Username</FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        id="user-username"
                        placeholder="e.g. amarachen"
                        aria-invalid={hasUsernameError}
                        disabled={isLoading}
                        autoComplete="username"
                        className={cn(
                          (isCheckingUsername || isUsernameAvailable) && 'pr-9',
                          isUsernameAvailable &&
                            'border-success focus-visible:border-success focus-visible:ring-success/30'
                        )}
                        onChange={(event) => {
                          usernameManuallyEdited.current = true
                          field.onChange(event)
                        }}
                      />
                      {isCheckingUsername ? (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5">
                          <LoaderCircle
                            className="size-4 animate-spin text-muted-foreground"
                            aria-hidden
                          />
                        </div>
                      ) : null}
                      {!isCheckingUsername && isUsernameAvailable ? (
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
                  <FieldLabel htmlFor="user-phone">Phone number (optional)</FieldLabel>
                  <Input
                    {...field}
                    id="user-phone"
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
                    <FieldLabel htmlFor="user-password">Password</FieldLabel>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLoading}
                      onClick={handleGeneratePassword}
                    >
                      Generate Random Password
                    </Button>
                  </div>
                  <div className="relative">
                    <Input
                      {...field}
                      id="user-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 8 characters"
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
                            onClick={() => setShowPassword((value) => !value)}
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
        <Button type="button" variant="ghost" disabled={isLoading} onClick={handleClear}>
          Clear
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          disabled={isLoading || isCheckingUsername || isUsernameTaken}
        >
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin" />
              Creating
            </>
          ) : (
            'Save'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { CreateForm }
