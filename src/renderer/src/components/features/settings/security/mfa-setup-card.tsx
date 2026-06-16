import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check
} from 'lucide-react'
import { z } from 'zod'
import { QRCodeSVG } from 'qrcode.react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { useAuthStore } from '@renderer/stores/auth-store'

const verifyMfaSchema = z.object({
  code: z
    .string()
    .length(6, 'Verification code must be exactly 6 digits')
    .regex(/^\d+$/, 'Verification code must contain only numbers')
})

const disableMfaSchema = z.object({
  password: z.string().min(1, 'Password is required to disable MFA')
})

type VerifyMfaFormValues = z.infer<typeof verifyMfaSchema>
type DisableMfaFormValues = z.infer<typeof disableMfaSchema>

export function MfaSetupCard(): React.ReactNode {
  const token = useAuthStore((state) => state.token)
  const user = useAuthStore((state) => state.user)
  const bootstrap = useAuthStore((state) => state.bootstrap)

  const [showDisablePassword, setShowDisablePassword] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  const handleCopySecret = async (): Promise<void> => {
    if (!mfaSetupData) return
    try {
      await navigator.clipboard.writeText(mfaSetupData.secret)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  const [mfaSetupData, setMfaSetupData] = React.useState<{
    secret: string
    qrCodeUrl: string
  } | null>(null)

  const [mfaError, setMfaError] = React.useState<string | null>(null)
  const [mfaSuccess, setMfaSuccess] = React.useState<string | null>(null)
  const [isSettingUpMfa, setIsSettingUpMfa] = React.useState(false)
  const [isDisablingMfa, setIsDisablingMfa] = React.useState(false)

  const mfaForm = useForm<VerifyMfaFormValues>({
    resolver: zodResolver(verifyMfaSchema),
    defaultValues: { code: '' }
  })

  const disableMfaForm = useForm<DisableMfaFormValues>({
    resolver: zodResolver(disableMfaSchema),
    defaultValues: { password: '' }
  })

  const handleStartMfaSetup = async (): Promise<void> => {
    setMfaError(null)
    setMfaSuccess(null)
    if (!token) return
    setIsSettingUpMfa(true)

    try {
      const response = await window.api.auth.generateMfaSecret({ token })
      if (!response.success) {
        setMfaError(response.error ?? 'Failed to initiate MFA setup.')
      } else {
        setMfaSetupData(response.data)
      }
    } catch (err: unknown) {
      setMfaError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsSettingUpMfa(false)
    }
  }

  const handleVerifyMfa = async (values: VerifyMfaFormValues): Promise<void> => {
    setMfaError(null)
    setMfaSuccess(null)
    if (!token || !mfaSetupData) return

    try {
      const response = await window.api.auth.enableMfa({
        token,
        secret: mfaSetupData.secret,
        code: values.code
      })

      if (response.success) {
        setMfaSuccess('Multi-Factor Authentication enabled successfully.')
        setMfaSetupData(null)
        mfaForm.reset()
        await bootstrap() // refresh auth store state
      } else {
        setMfaError(response.error ?? 'Verification failed. Please check the code.')
      }
    } catch (err: unknown) {
      setMfaError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    }
  }

  const handleDisableMfa = async (values: DisableMfaFormValues): Promise<void> => {
    setMfaError(null)
    setMfaSuccess(null)
    if (!token) return

    try {
      const response = await window.api.auth.disableMfa({
        token,
        password: values.password
      })

      if (response.success) {
        setMfaSuccess('Multi-Factor Authentication disabled successfully.')
        setIsDisablingMfa(false)
        disableMfaForm.reset()
        await bootstrap() // refresh auth store state
      } else {
        setMfaError(response.error ?? 'Failed to verify password.')
      }
    } catch (err: unknown) {
      setMfaError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    }
  }

  const formatSecret = (secret: string): string => {
    return secret.match(/.{1,4}/g)?.join(' ') ?? secret
  }

  return (
    <Card className="mt-4">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-body-strong text-foreground">Multi-factor authentication (MFA)</h2>
            <p className="text-body text-muted-foreground mt-1">
              Adds an extra layer of security to your login access.
            </p>
          </div>
          {user?.mfa_enabled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
              <ShieldCheck className="size-3.5" />
              Enabled
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              <ShieldAlert className="size-3.5" />
              Disabled
            </span>
          )}
        </div>

        {mfaError ? (
          <Alert variant="destructive" className="mb-4">
            <ShieldAlert className="size-4" />
            <AlertTitle>Setup error</AlertTitle>
            <AlertDescription>{mfaError}</AlertDescription>
          </Alert>
        ) : null}

        {mfaSuccess ? (
          <Alert className="mb-4 border-success/20 bg-success/5 text-success">
            <CheckCircle2 className="size-4 text-success" />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>{mfaSuccess}</AlertDescription>
          </Alert>
        ) : null}

        {/* MFA NOT ENABLED & NOT IN SETUP STATE */}
        {!user?.mfa_enabled && !mfaSetupData ? (
          <div className="space-y-4 rounded-lg border border-dashed border-border p-6 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Shield className="size-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-body-strong text-foreground">Secure your account</h3>
              <p className="text-body text-muted-foreground max-w-md mx-auto">
                Use a mobile authenticator app (Google Authenticator, Microsoft Authenticator,
                1Password) to scan the QR code and receive verification codes.
              </p>
            </div>
            <Button onClick={handleStartMfaSetup} disabled={isSettingUpMfa}>
              {isSettingUpMfa ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Generating secret
                </>
              ) : (
                'Set up authenticator app'
              )}
            </Button>
          </div>
        ) : null}

        {/* MFA SETUP STAGE (ENROLLMENT IN PROGRESS) */}
        {!user?.mfa_enabled && mfaSetupData ? (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[480px_1fr]">
              {/* Left Column: QR Code Visualizer */}
              <div className="flex flex-col items-center justify-center rounded-xl bg-card p-6 text-center h-full min-h-[260px]">
                <div className="relative flex size-44 items-center justify-center rounded-lg border border-border bg-white p-4">
                  <QRCodeSVG
                    value={mfaSetupData.qrCodeUrl}
                    size={144}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <span className="text-caption text-muted-foreground mt-4 font-medium">
                  Scan using your preferred authenticator app
                </span>
              </div>

              {/* Right Column: Step-by-Step setup instructions */}
              <div className="flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  {/* Step 1 */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        1
                      </span>
                      <h3 className="text-body-strong text-foreground">
                        Configure authenticator app
                      </h3>
                    </div>
                    <p className="text-body text-muted-foreground pl-8">
                      Scan the QR code, or enter this key manually in your authenticator app:
                    </p>
                    <div className="flex items-center gap-2 pl-8 mt-2">
                      <code className="rounded bg-muted px-3 py-1.5 font-mono text-xs text-foreground tracking-wider select-all border border-border max-w-xs truncate">
                        {formatSecret(mfaSetupData.secret)}
                      </code>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        onClick={handleCopySecret}
                        className="size-8 cursor-pointer"
                        aria-label="Copy secret key"
                      >
                        {copied ? (
                          <Check className="size-3.5 text-success" />
                        ) : (
                          <Copy className="size-3.5 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="border-t border-border pt-6 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        2
                      </span>
                      <h3 className="text-body-strong text-foreground">
                        Confirm verification code
                      </h3>
                    </div>
                    <p className="text-body text-muted-foreground pl-8">
                      Enter the 6-digit code from your authenticator app to verify setup:
                    </p>

                    <form
                      onSubmit={mfaForm.handleSubmit(handleVerifyMfa)}
                      className="flex flex-col items-start gap-4 pl-8 mt-3"
                    >
                      <Controller
                        name="code"
                        control={mfaForm.control}
                        render={({ field, fieldState }) => (
                          <Field data-invalid={fieldState.invalid}>
                            <div className="flex justify-start py-1">
                              <InputOTP
                                id="mfa-verification-code"
                                maxLength={6}
                                value={field.value || ''}
                                onChange={field.onChange}
                                disabled={mfaForm.formState.isSubmitting}
                                containerClassName="gap-2"
                              >
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={0}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={1}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={2}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={3}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={4}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                                <InputOTPGroup>
                                  <InputOTPSlot
                                    index={5}
                                    className="size-11 text-base font-semibold"
                                  />
                                </InputOTPGroup>
                              </InputOTP>
                            </div>
                            {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                          </Field>
                        )}
                      />

                      <div className="flex justify-end gap-2 w-full pt-2">
                        <Button
                          variant="ghost"
                          type="button"
                          onClick={() => setMfaSetupData(null)}
                          disabled={mfaForm.formState.isSubmitting}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" disabled={mfaForm.formState.isSubmitting}>
                          {mfaForm.formState.isSubmitting ? (
                            <>
                              <LoaderCircle className="animate-spin" />
                              Verifying
                            </>
                          ) : (
                            'Enable MFA'
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* MFA ENABLED (DEACTIVATE OR STATUS AREA) */}
        {user?.mfa_enabled ? (
          <div className="space-y-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center justify-between rounded-md border border-border/80 bg-muted/30 p-5">
              <div className="flex items-start gap-4">
                <div className="flex size-10 items-center justify-center rounded-md bg-success/10 text-success shrink-0 border border-success/20">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h3 className="text-body-strong text-foreground">Authenticator app active</h3>
                  <p className="text-body text-muted-foreground mt-1 max-w-xl">
                    Your account is secure. During sign-in, you will be prompted to enter a 6-digit
                    verification code generated by your authenticator app.
                  </p>
                </div>
              </div>

              <Button variant="destructive" onClick={() => setIsDisablingMfa(true)}>
                Disable MFA
              </Button>
            </div>

            <Dialog open={isDisablingMfa} onOpenChange={setIsDisablingMfa}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Disable multi-factor authentication</DialogTitle>
                  <DialogDescription className="mt-1.5">
                    Disabling MFA reduces your account security. Please verify your account password
                    to confirm this action:
                  </DialogDescription>
                </DialogHeader>

                <form
                  onSubmit={disableMfaForm.handleSubmit(handleDisableMfa)}
                  className="space-y-4 mt-2"
                >
                  <Controller
                    name="password"
                    control={disableMfaForm.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="disable-mfa-password">
                          Confirm your password
                        </FieldLabel>
                        <div className="relative">
                          <Input
                            {...field}
                            id="disable-mfa-password"
                            type={showDisablePassword ? 'text' : 'password'}
                            placeholder="Enter account password"
                            disabled={disableMfaForm.formState.isSubmitting}
                            className="pr-10"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={disableMfaForm.formState.isSubmitting || !field.value}
                            className="absolute inset-y-0 right-1 my-auto cursor-pointer"
                            onClick={() => setShowDisablePassword((show) => !show)}
                          >
                            {showDisablePassword ? <EyeOff /> : <Eye />}
                          </Button>
                        </div>
                        {fieldState.invalid ? <FieldError errors={[fieldState.error]} /> : null}
                      </Field>
                    )}
                  />

                  <DialogFooter className="flex justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => setIsDisablingMfa(false)}
                      disabled={disableMfaForm.formState.isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="destructive"
                      disabled={disableMfaForm.formState.isSubmitting}
                    >
                      {disableMfaForm.formState.isSubmitting ? (
                        <>
                          <LoaderCircle className="animate-spin" />
                          Disabling...
                        </>
                      ) : (
                        'Disable MFA'
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
