import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'

import { loginFormSchema, type LoginFormValues } from '@shared/auth/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useAuth } from '@/hooks/use-auth'
import appIcon from '@resources/icon.png'
import { useAuthStore } from '@renderer/stores/auth-store'

const defaultValues: LoginFormValues = {
  identifier: '',
  password: ''
}

/** Login screen — the only route reachable without authentication. */
function Login(): React.ReactNode {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = React.useState(false)
  const [authError, setAuthError] = React.useState<string | null>(null)
  const [mfaUserId, setMfaUserId] = React.useState<string | null>(null)
  const [mfaCode, setMfaCode] = React.useState('')
  const [isVerifyingMfa, setIsVerifyingMfa] = React.useState(false)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues
  })

  const isSubmitting = form.formState.isSubmitting

  const handleSubmit = async (values: LoginFormValues): Promise<void> => {
    setAuthError(null)
    const result = await login(values)

    if (result.success) {
      if (result.mfaRequired) {
        setMfaUserId(result.userId)
        return
      }
      navigate({ to: '/' })
      return
    }

    setAuthError(result.error)
  }

  const handleMfaSubmit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault()
    if (!mfaUserId) return
    if (mfaCode.length !== 6) {
      setAuthError('Please enter a 6-digit code.')
      return
    }

    setAuthError(null)
    setIsVerifyingMfa(true)

    const result = await useAuthStore.getState().verifyMfaLogin(mfaUserId, mfaCode)
    setIsVerifyingMfa(false)

    if (result.success) {
      navigate({ to: '/' })
      return
    }

    setAuthError(result.error)
  }

  return (
    <div className="flex min-h-screen items-center justify-center fluent-mica p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <img
            src={appIcon}
            alt="Northwind POS Logo"
            className="size-12 rounded-lg object-contain shadow-fluent-rest"
          />
          <div className="space-y-1">
            <h1 className="text-title text-foreground">
              {mfaUserId ? 'Verification code' : 'Sign in'}
            </h1>
            <p className="text-body text-muted-foreground">
              {mfaUserId
                ? 'Enter the 6-digit code from your authenticator app.'
                : 'Enter your credentials to access Northwind POS.'}
            </p>
          </div>
        </div>

        <Card className="w-full">
          <CardContent>
            {mfaUserId ? (
              <form onSubmit={handleMfaSubmit} className="flex flex-col gap-6" noValidate>
                {authError ? (
                  <Alert variant="destructive">
                    <AlertTitle>Unable to sign in</AlertTitle>
                    <AlertDescription>{authError}</AlertDescription>
                  </Alert>
                ) : null}

                <FieldGroup className="gap-4">
                  <Field>
                    <FieldLabel htmlFor="login-mfa-code">MFA verification code</FieldLabel>
                    <div className="flex justify-center py-1">
                      <InputOTP
                        id="login-mfa-code"
                        maxLength={6}
                        value={mfaCode}
                        onChange={(value) => setMfaCode(value.replace(/\D/g, ''))}
                        disabled={isVerifyingMfa}
                        autoFocus
                        containerClassName="gap-2"
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPGroup>
                          <InputOTPSlot index={1} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPGroup>
                          <InputOTPSlot index={2} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPGroup>
                          <InputOTPSlot index={3} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPGroup>
                          <InputOTPSlot index={4} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPGroup>
                          <InputOTPSlot index={5} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                  </Field>
                </FieldGroup>

                <div className="flex flex-col gap-2">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isVerifyingMfa || mfaCode.length !== 6}
                  >
                    {isVerifyingMfa ? (
                      <>
                        <LoaderCircle className="animate-spin" />
                        Verifying code
                      </>
                    ) : (
                      'Verify & sign in'
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    disabled={isVerifyingMfa}
                    onClick={() => {
                      setMfaUserId(null)
                      setMfaCode('')
                      setAuthError(null)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={form.handleSubmit(handleSubmit)}
                className="flex flex-col gap-6"
                noValidate
              >
                {authError ? (
                  <Alert variant="destructive">
                    <AlertTitle>Unable to sign in</AlertTitle>
                    <AlertDescription>{authError}</AlertDescription>
                  </Alert>
                ) : null}

                <FieldGroup className="gap-4">
                  <Controller
                    name="identifier"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="login-identifier">Username or phone number</FieldLabel>
                        <Input
                          {...field}
                          id="login-identifier"
                          placeholder="e.g. superadmin or 09xxxxxxxx"
                          aria-invalid={fieldState.invalid}
                          disabled={isSubmitting}
                          autoComplete="username"
                          autoFocus
                        />
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </Field>
                    )}
                  />

                  <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="login-password">Password</FieldLabel>
                        <div className="relative">
                          <Input
                            {...field}
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            aria-invalid={fieldState.invalid}
                            disabled={isSubmitting}
                            autoComplete="current-password"
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={isSubmitting || !field.value}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute inset-y-0 right-1 my-auto"
                            onClick={() => setShowPassword((value) => !value)}
                          >
                            {showPassword ? <EyeOff /> : <Eye />}
                          </Button>
                        </div>
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </Field>
                    )}
                  />
                </FieldGroup>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="animate-spin" />
                      Signing in
                    </>
                  ) : (
                    'Sign in'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Login
