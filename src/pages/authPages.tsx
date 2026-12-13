import { ExploreDemoLink } from '../components/public/ExploreDemoLink'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { type FormEvent, useState } from 'react'
import { SignInForm } from '../components/auth/SignInForm'
import { Badge } from '../components/ui/Badge'
import { routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import { canUseDevAuth } from '../services/authService'
import { backendAuthService } from '../services/backendAuthService'
import { readSupabaseConfiguration } from '../config/supabase'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/TextField'

function returnPath(from: unknown, prefix: string, fallback: string) {
  return typeof from === 'string' && from.startsWith(prefix) ? from : fallback
}

function AuthPreviewUnavailable({ description }: { description: string }) {
  return (
    <div className="flex flex-col gap-3">
      <Badge tone="warning">Unavailable in this preview</Badge>
      <p className="text-sm text-text-muted">{description}</p>
      <p className="text-xs text-text-muted">
        This preview does not request or transmit credentials, personal
        information, or verification codes.
      </p>
    </div>
  )
}

export function LoginPage() {
  const { signIn } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const devAuthEnabled = canUseDevAuth()
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-primary">Customer access</p>
        <h1 className="mt-2 text-2xl font-semibold">
          {backendAuthEnabled ? 'Sign in to GTH' : devAuthEnabled ? 'Development sign-in' : 'Authentication required'}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          {backendAuthEnabled
            ? 'Use your verified GTH account credentials.'
            : devAuthEnabled
            ? 'Creates a local fictional session in sessionStorage for navigation testing only.'
            : 'Development authentication is disabled in production builds. Backend authentication is not yet connected.'}
        </p>
      </div>
      {devAuthEnabled || backendAuthEnabled ? (
        <SignInForm
          role="customer"
          onSubmit={async (input) => {
            await signIn({ ...input, role: 'customer' })
            navigate(returnPath(from, '/app', routes.customer.root))
          }}
        />
      ) : (
        <>
          <Badge tone="warning">
            Production fail-closed: backend authentication is not configured
          </Badge>
          <ExploreDemoLink />
        </>
      )}
      <div className="flex flex-wrap justify-between gap-2 border-t border-white/8 pt-4 text-xs text-on-surface-variant">
        <Link to={routes.register} className="hover:text-primary">
          Open account
        </Link>
        <Link to={routes.forgotPassword} className="hover:text-primary">
          Forgot password?
        </Link>
        <Link to={routes.twoFactor} className="hover:text-primary">
          2FA preview
        </Link>
      </div>
    </div>
  )
}

export function RegisterPage() {
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setMessage(null)
    setError(null)
    try {
      const result = await backendAuthService.register({ email, password, displayName })
      setMessage(result === 'signed_in' ? 'Account created. You can continue to sign in.' : 'Check your email to verify your account.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Registration could not continue.')
    } finally {
      setPending(false)
    }
  }

  if (backendAuthEnabled) {
    return (
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <div><p className="label-micro text-primary">Account opening</p><h1 className="mt-2 text-2xl font-semibold">Create GTH Account</h1><p className="mt-2 text-sm text-text-muted">Create an email-verified customer account. Financial operations remain disabled.</p></div>
        <TextField label="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <TextField label="Password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        {error ? <p className="text-sm text-negative">{error}</p> : null}
        <Button type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create account'}</Button>
        <Link to={routes.login} className="text-xs text-on-surface-variant hover:text-primary">Already have an account? Sign in</Link>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-primary">Account opening</p>
        <h1 className="mt-2 text-2xl font-semibold">Create GTH Account</h1>
        <p className="mt-2 text-sm text-text-muted">
          Registration is unavailable during this development preview. No
          account information or credentials are collected.
        </p>
      </div>
      <Badge tone="warning">Registration unavailable</Badge>
      <ExploreDemoLink />
      <Link
        to={routes.login}
        className="text-xs text-on-surface-variant hover:text-primary"
      >
        Already have an account? Sign in
      </Link>
    </div>
  )
}

export function VerifyEmailPage() {
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Email verification</p>
      <h1 className="text-2xl font-semibold">Verify your email address</h1>
      <AuthPreviewUnavailable description="Email verification requires a connected identity service, which is not available in this preview." />
    </div>
  )
}

export function ForgotPasswordPage() {
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  if (backendAuthEnabled) {
    return <form className="flex flex-col gap-4" onSubmit={async (event) => { event.preventDefault(); setError(null); try { await backendAuthService.requestPasswordRecovery(email); setMessage('If the account exists, a recovery email has been sent.') } catch (caught) { setError(caught instanceof Error ? caught.message : 'Recovery could not continue.') } }}><p className="label-micro text-primary">Password recovery</p><h1 className="text-2xl font-semibold">Forgot password</h1><TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />{message ? <p className="text-sm text-primary">{message}</p> : null}{error ? <p className="text-sm text-negative">{error}</p> : null}<Button type="submit">Send recovery email</Button></form>
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Password recovery</p>
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <AuthPreviewUnavailable description="Password recovery and email delivery are not connected to an identity service." />
      <Link
        to={routes.resetPassword}
        className="text-xs text-primary hover:underline"
      >
        Preview reset password screen →
      </Link>
    </div>
  )
}

export function ResetPasswordPage() {
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  if (backendAuthEnabled) return <form className="flex flex-col gap-4" onSubmit={async (event) => { event.preventDefault(); try { await backendAuthService.completePasswordRecovery(password); setMessage('Your password has been updated.') } catch (caught) { setMessage(caught instanceof Error ? caught.message : 'Password update could not continue.') } }}><p className="label-micro text-primary">Password reset</p><h1 className="text-2xl font-semibold">Set a new password</h1><TextField label="New password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />{message ? <p className="text-sm text-primary">{message}</p> : null}<Button type="submit">Update password</Button></form>
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Password reset</p>
      <h1 className="text-2xl font-semibold">Set a new password</h1>
      <AuthPreviewUnavailable description="Password changes are unavailable until a verified backend identity service is connected." />
    </div>
  )
}

export function RecoverPage() {
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Account recovery</p>
      <h1 className="text-2xl font-semibold">Recover account access</h1>
      <AuthPreviewUnavailable description="Account recovery is not available until a verified backend identity service is connected." />
      <Link
        to={routes.recoveryCodes}
        className="text-xs text-primary hover:underline"
      >
        Use a recovery code →
      </Link>
    </div>
  )
}

export function TwoFactorPage() {
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Two-factor authentication</p>
      <h1 className="text-2xl font-semibold">Enter 2FA code</h1>
      <AuthPreviewUnavailable description="Two-factor verification is not connected to a backend identity service." />
      <Link
        to={routes.recoveryCodes}
        className="text-xs text-primary hover:underline"
      >
        Use backup recovery code →
      </Link>
    </div>
  )
}

export function RecoveryCodesPage() {
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Backup access</p>
      <h1 className="text-2xl font-semibold">Recovery code verification</h1>
      <AuthPreviewUnavailable description="Recovery code verification is unavailable; this build does not issue or verify codes." />
    </div>
  )
}

export function AdminLoginPage() {
  const { signInAdministrator } = useSession()
  const navigate = useNavigate()
  const devAuthEnabled = canUseDevAuth()
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-secondary">Operator access</p>
        <h1 className="mt-2 text-2xl font-semibold">Administrator sign-in</h1>
        <p className="mt-2 text-sm text-text-muted">
          {backendAuthEnabled
            ? 'Only provisioned administrators can continue. You can manage MFA separately after signing in.'
            : devAuthEnabled
            ? 'Local development session only. MFA is available separately for administrator accounts.'
            : 'Administrator development sign-in is disabled in production builds.'}
        </p>
      </div>
      {devAuthEnabled || backendAuthEnabled ? (
        <SignInForm
          role="administrator"
          onSubmit={async (input) => {
            await signInAdministrator({
              ...input,
              role: 'administrator',
              accountMode: 'live',
            })
            navigate(routes.admin.root)
          }}
        />
      ) : (
        <Badge tone="warning">
          Production fail-closed: operator login disabled
        </Badge>
      )}
      <Link
        to={routes.admin.mfa}
        className="text-xs text-secondary hover:underline"
      >
        Preview Administrator MFA screen →
      </Link>
    </div>
  )
}

export function AdminMfaPage() {
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const [status, setStatus] = useState<{ enabled: boolean; factorId: string | null } | null>(null)
  const [factor, setFactor] = useState<{ factorId: string; uri: string; secret: string } | null>(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (backendAuthEnabled) {
    return <div className="flex flex-col gap-4"><div><p className="label-micro text-secondary">Operator security</p><h1 className="text-2xl font-semibold">Administrator MFA</h1><p className="mt-2 text-sm text-text-muted">MFA enrollment is optional and can be managed for additional account security.</p></div><Button type="button" disabled={pending} onClick={() => { setPending(true); void backendAuthService.getMfaStatus().then((next) => setStatus(next)).catch((caught) => setMessage(caught instanceof Error ? caught.message : 'MFA status unavailable.')).finally(() => setPending(false)) }}>{pending ? 'Checking…' : 'Check authenticator status'}</Button>{status?.enabled ? <form className="flex flex-col gap-4" onSubmit={async (event) => { event.preventDefault(); if (!status.factorId) return; setPending(true); try { await backendAuthService.verifyMfa(status.factorId, code); setMessage('MFA verified. Return to the administrator console.'); } catch (caught) { setMessage(caught instanceof Error ? caught.message : 'MFA verification failed.') } finally { setPending(false) } }}><TextField label="Authenticator code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} minLength={6} maxLength={8} required /><Button type="submit" disabled={pending}>Verify MFA</Button></form> : <Button type="button" onClick={async () => { setPending(true); try { setFactor(await backendAuthService.enrollMfa()); setMessage('Scan the URI with an authenticator, then verify the generated code.') } catch (caught) { setMessage(caught instanceof Error ? caught.message : 'MFA enrollment failed.') } finally { setPending(false) } }}>Enroll authenticator</Button>}{factor ? <div className="rounded-lg border border-white/10 p-3 text-xs text-text-muted"><p>Authenticator URI</p><p className="mt-1 break-all text-on-surface">{factor.uri}</p><p className="mt-3">Manual secret</p><p className="mt-1 break-all text-on-surface">{factor.secret}</p><form className="mt-4 flex flex-col gap-3" onSubmit={async (event) => { event.preventDefault(); setPending(true); try { await backendAuthService.verifyMfa(factor.factorId, code); setStatus({ enabled: true, factorId: factor.factorId }); setMessage('MFA enrolled and verified.') } catch (caught) { setMessage(caught instanceof Error ? caught.message : 'MFA verification failed.') } finally { setPending(false) } }}><TextField label="Verification code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} required /><Button type="submit" disabled={pending}>Verify enrollment</Button></form></div> : null}{message ? <p className="text-sm text-text-muted">{message}</p> : null}</div>
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-secondary">Operator security</p>
      <h1 className="text-2xl font-semibold">Administrator MFA</h1>
      <AuthPreviewUnavailable description="Administrator MFA is unavailable until a verified backend authentication service is connected." />
    </div>
  )
}
