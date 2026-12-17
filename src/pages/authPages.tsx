import { ExploreDemoLink } from '../components/public/ExploreDemoLink'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { type FormEvent, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { SignInForm } from '../components/auth/SignInForm'
import { Badge } from '../components/ui/Badge'
import { routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import { canUseDevAuth } from '../services/authService'
import { backendAuthService } from '../services/backendAuthService'
import { readSupabaseConfiguration } from '../config/supabase'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/TextField'
import { SelectField } from '../components/ui/SelectField'

const registrationCountries = [
  { value: 'South Africa', label: 'South Africa' },
  { value: 'Botswana', label: 'Botswana' },
  { value: 'Eswatini', label: 'Eswatini' },
  { value: 'Lesotho', label: 'Lesotho' },
  { value: 'Namibia', label: 'Namibia' },
  { value: 'Nigeria', label: 'Nigeria' },
  { value: 'Kenya', label: 'Kenya' },
  { value: 'Ghana', label: 'Ghana' },
  { value: 'United Kingdom', label: 'United Kingdom' },
  { value: 'United States', label: 'United States' },
  { value: 'Other', label: 'Other' },
]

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
  const { signIn, signInAdministrator } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const devAuthEnabled = canUseDevAuth()
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const [userType, setUserType] = useState<'customer' | 'administrator'>(
    'customer',
  )

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-primary">Customer access</p>
        <h1 className="mt-2 text-2xl font-semibold">
          {userType === 'administrator'
            ? 'Administrator sign-in'
            : backendAuthEnabled
              ? 'Sign in to GTH'
              : devAuthEnabled
                ? 'Development sign-in'
                : 'Authentication required'}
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
        <>
          <fieldset className="flex gap-4 text-sm">
            <legend className="mb-2 font-label text-sm font-semibold">
              Account type
            </legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="login-user-type"
                checked={userType === 'customer'}
                onChange={() => setUserType('customer')}
              />
              Customer
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="login-user-type"
                checked={userType === 'administrator'}
                onChange={() => setUserType('administrator')}
              />
              Administrator
            </label>
          </fieldset>
          <SignInForm
            role={userType}
            onSubmit={async (input) => {
              if (userType === 'administrator') {
                await signInAdministrator({
                  ...input,
                  role: 'administrator',
                  accountMode: 'live',
                })
                navigate(routes.admin.root)
              } else {
                await signIn({ ...input, role: 'customer' })
                navigate(
                  backendAuthEnabled
                    ? returnPath(from, '/app', routes.customer.root)
                    : routes.demo.root,
                )
              }
            }}
          />
        </>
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
      </div>
    </div>
  )
}

export function RegisterPage() {
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [country, setCountry] = useState('South Africa')
  const [cellphoneNumber, setCellphoneNumber] = useState('')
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
      if (!fullName.trim() || !idNumber.trim() || !country || !cellphoneNumber.trim()) {
        throw new Error('Please complete your name, ID number, country, and cellphone number.')
      }
      if (!/^[+\d][\d\s().-]{6,19}$/.test(cellphoneNumber.trim())) {
        throw new Error('Enter a valid cellphone number, including the country code when possible.')
      }
      const result = await backendAuthService.register({
        email,
        password,
        fullName,
        idNumber,
        country,
        cellphoneNumber,
        displayName,
      })
      if (result === 'signed_in') {
        navigate(routes.customer.root, { replace: true })
        return
      }
      setMessage('Account created. Verify your email, then sign in to continue.')
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Registration could not continue.',
      )
    } finally {
      setPending(false)
    }
  }

  if (backendAuthEnabled) {
    return (
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <div>
          <p className="label-micro text-primary">Account opening</p>
          <h1 className="mt-2 text-2xl font-semibold">Create GTH Account</h1>
          <p className="mt-2 text-sm text-text-muted">
            Create a standard customer account. Financial operations remain
            disabled.
          </p>
        </div>
        <TextField label="Name and surname" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
        <TextField label="ID number" value={idNumber} onChange={(event) => setIdNumber(event.target.value)} required />
        <SelectField label="Country" value={country} onChange={(event) => setCountry(event.target.value)} options={registrationCountries} required />
        <TextField label="Cellphone number" type="tel" autoComplete="tel" value={cellphoneNumber} onChange={(event) => setCellphoneNumber(event.target.value)} required />
        <TextField
          label="Display name"
          hint="Optional. If blank, your name and surname will be used."
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
          endAdornment={
            <button
              type="button"
              className="rounded p-1 text-text-muted hover:text-on-surface"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        {error ? <p className="text-sm text-negative">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? 'Creating…' : 'Create account'}
        </Button>
        <p className="text-xs text-text-muted">
          No identity documents are collected during registration. Deposits, withdrawals, and trading remain disabled until the required services are connected.
        </p>
        <Link
          to={routes.login}
          className="text-xs text-on-surface-variant hover:text-primary"
        >
          Already have an account? Sign in
        </Link>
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
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          event.preventDefault()
          setError(null)
          try {
            await backendAuthService.requestPasswordRecovery(email)
            setMessage(
              'If the account exists, a recovery code has been requested.',
            )
          } catch (caught) {
            const detail =
              caught instanceof Error ? caught.message.toLowerCase() : ''
            setError(
              detail.includes('rate limit')
                ? 'Too many recovery requests. Please wait a few minutes and try again, or ask the Supabase project administrator to configure production SMTP.'
                : caught instanceof Error
                  ? caught.message
                  : 'Recovery could not continue.',
            )
          }
        }}
      >
        <p className="label-micro text-primary">Password recovery</p>
        <h1 className="text-2xl font-semibold">Forgot password</h1>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        {error ? <p className="text-sm text-negative">{error}</p> : null}
        <Button type="submit">Send code</Button>
      </form>
    )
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
  if (backendAuthEnabled)
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          event.preventDefault()
          try {
            await backendAuthService.completePasswordRecovery(password)
            setMessage('Your password has been updated.')
          } catch (caught) {
            setMessage(
              caught instanceof Error
                ? caught.message
                : 'Password update could not continue.',
            )
          }
        }}
      >
        <p className="label-micro text-primary">Password reset</p>
        <h1 className="text-2xl font-semibold">Set a new password</h1>
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {message ? <p className="text-sm text-primary">{message}</p> : null}
        <Button type="submit">Update password</Button>
      </form>
    )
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
            ? 'Only provisioned administrators can continue with standard email and password sign-in.'
            : devAuthEnabled
              ? 'Local development session only.'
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
    </div>
  )
}
