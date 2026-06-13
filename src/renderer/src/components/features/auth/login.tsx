import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Controller, useForm } from 'react-hook-form'
import { Eye, EyeOff, LoaderCircle, Store } from 'lucide-react'

import { loginFormSchema, type LoginFormValues } from '@shared/auth/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/use-auth'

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

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues
  })

  const isSubmitting = form.formState.isSubmitting

  const handleSubmit = async (values: LoginFormValues): Promise<void> => {
    setAuthError(null)
    const result = await login(values)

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
          <span className="flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-fluent-rest">
            <Store className="size-6" aria-hidden />
          </span>
          <div className="space-y-1">
            <h1 className="text-title text-foreground">Sign in</h1>
            <p className="text-body text-muted-foreground">
              Enter your credentials to access Northwind POS.
            </p>
          </div>
        </div>

        <Card className="w-full">
          <CardContent>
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
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Login
