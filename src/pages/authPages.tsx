import { ExploreDemoLink } from '../components/public/ExploreDemoLink'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SignInForm } from '../components/auth/SignInForm'
import { Badge } from '../components/ui/Badge'
import { routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import { canUseDevAuth } from '../services/authService'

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
        <>
          <Badge tone="warning">
            Production fail-closed: sign-in unavailable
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
  return (
    <div className="flex flex-col gap-4">
      <p className="label-micro text-secondary">Operator security</p>
      <h1 className="text-2xl font-semibold">Administrator MFA</h1>
      <AuthPreviewUnavailable description="Administrator MFA is unavailable until a verified backend authentication service is connected." />
    </div>
  )
}
