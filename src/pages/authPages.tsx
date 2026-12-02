import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SignInForm } from '../components/auth/SignInForm'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/TextField'
import { useToast } from '../components/ui/useToast'
import { routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import { canUseDevAuth } from '../services/authService'

function returnPath(from: unknown, prefix: string, fallback: string) {
  return typeof from === 'string' && from.startsWith(prefix) ? from : fallback
}

export function LoginPage() {
  const { signIn } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const devAuthEnabled = canUseDevAuth()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-primary">Customer access</p>
        <h1 className="mt-2 text-2xl font-semibold">
          {devAuthEnabled ? 'Development sign-in' : 'Authentication required'}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          {devAuthEnabled
            ? 'Creates a local fictional session in sessionStorage for navigation testing only.'
            : 'Development authentication is disabled in production builds. Backend authentication is not yet connected.'}
        </p>
      </div>
      {devAuthEnabled ? (
        <SignInForm
          role="customer"
          onSubmit={async (input) => {
            await signIn({ ...input, role: 'customer' })
            navigate(returnPath(from, '/app', routes.customer.root))
          }}
        />
      ) : (
        <Badge tone="warning">
          Production fail-closed: sign-in unavailable
        </Badge>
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
  const { pushToast } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    pushToast({
      tone: 'warning',
      title: 'Registration disabled',
      message:
        'Account creation requires backend identity verification. No data was stored.',
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-primary">Account opening</p>
        <h1 className="mt-2 text-2xl font-semibold">Create GTH Account</h1>
        <p className="mt-2 text-sm text-text-muted">
          Validation preview only. Do not submit real credentials or identity
          documents.
        </p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <TextField
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Password"
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" className="w-full">
          Preview Registration
        </Button>
      </form>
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
  const { pushToast } = useToast()
  const [code, setCode] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Email verification</p>
      <h1 className="text-2xl font-semibold">Verify your email address</h1>
      <p className="text-sm text-text-muted">
        Verification codes are validated by the backend identity service once
        connected.
      </p>
      <TextField
        label="6-digit verification code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="000000"
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Verification unavailable',
            message:
              'Email verification is not connected to an identity provider yet.',
          })
        }
      >
        Preview Verify
      </Button>
    </div>
  )
}

export function ForgotPasswordPage() {
  const { pushToast } = useToast()
  const [email, setEmail] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Password recovery</p>
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <p className="text-sm text-text-muted">
        No recovery emails are sent in this frontend build.
      </p>
      <TextField
        label="Account email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Recovery disabled',
            message: 'Awaits backend auth.',
          })
        }
      >
        Request Reset (Preview)
      </Button>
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
  const { pushToast } = useToast()
  const [password, setPassword] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Password reset</p>
      <h1 className="text-2xl font-semibold">Set a new password</h1>
      <TextField
        label="New password"
        type="password"
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Password reset disabled',
            message: 'Awaits backend auth.',
          })
        }
      >
        Update Password (Preview)
      </Button>
    </div>
  )
}

export function RecoverPage() {
  const { pushToast } = useToast()
  const [identifier, setIdentifier] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Account recovery</p>
      <h1 className="text-2xl font-semibold">Recover account access</h1>
      <p className="text-sm text-text-muted">
        Recovery is not connected to an identity provider. Do not submit real
        identity documents.
      </p>
      <TextField
        label="Registered email"
        type="email"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Recovery preview only',
            message: 'No request sent.',
          })
        }
      >
        Preview Recovery
      </Button>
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
  const { pushToast } = useToast()
  const [totp, setTotp] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Two-factor authentication</p>
      <h1 className="text-2xl font-semibold">Enter 2FA code</h1>
      <p className="text-sm text-text-muted">
        MFA verification is a UI preview and is not enforced by a backend server
        yet.
      </p>
      <TextField
        label="Authenticator code"
        value={totp}
        onChange={(e) => setTotp(e.target.value)}
        placeholder="123456"
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: '2FA preview only',
            message: 'Backend MFA not connected.',
          })
        }
      >
        Verify Code (Preview)
      </Button>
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
  const { pushToast } = useToast()
  const [backupCode, setBackupCode] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-primary">Backup access</p>
      <h1 className="text-2xl font-semibold">Recovery code verification</h1>
      <p className="text-sm text-text-muted">
        Enter a one-time backup code. No codes are issued or verified in this
        frontend build.
      </p>
      <TextField
        label="Backup recovery code"
        value={backupCode}
        onChange={(e) => setBackupCode(e.target.value)}
        placeholder="XXXX-XXXX"
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Recovery code preview',
            message: 'Backend auth required.',
          })
        }
      >
        Submit Code (Preview)
      </Button>
    </div>
  )
}

export function AdminLoginPage() {
  const { signIn } = useSession()
  const navigate = useNavigate()
  const devAuthEnabled = canUseDevAuth()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="label-micro text-secondary">Operator access</p>
        <h1 className="mt-2 text-2xl font-semibold">Administrator sign-in</h1>
        <p className="mt-2 text-sm text-text-muted">
          {devAuthEnabled
            ? 'Local development session only. Separate MFA is required in production.'
            : 'Administrator development sign-in is disabled in production builds.'}
        </p>
      </div>
      {devAuthEnabled ? (
        <SignInForm
          role="administrator"
          onSubmit={async (input) => {
            await signIn({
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
  const { pushToast } = useToast()
  const [code, setCode] = useState('')
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-secondary">Operator security</p>
      <h1 className="text-2xl font-semibold">Administrator MFA</h1>
      <p className="text-sm text-text-muted">
        Hardware/TOTP second factor is required for production operator
        sessions. UI preview only.
      </p>
      <TextField
        label="Operator MFA code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="000000"
      />
      <Button
        onClick={() =>
          pushToast({
            tone: 'info',
            title: 'Admin MFA preview',
            message: 'Backend MFA not connected.',
          })
        }
      >
        Verify Operator MFA (Preview)
      </Button>
    </div>
  )
}
