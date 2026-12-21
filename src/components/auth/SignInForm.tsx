import { type FormEvent, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { readSupabaseConfiguration } from '../../config/supabase'
import type { AccountMode, UserRole } from '../../types/domain'
import { Button } from '../ui/Button'
import { TextField } from '../ui/TextField'

export function SignInForm({
  role,
  onSubmit,
}: {
  role: UserRole
  onSubmit: (input: {
    email: string
    password: string
    accountMode: AccountMode
  }) => Promise<void>
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [accountMode, setAccountMode] = useState<AccountMode>('demo')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const backendAuthEnabled = readSupabaseConfiguration().status === 'configured'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await onSubmit({ email, password, accountMode })
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Sign-in could not continue.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="gth-form-motion flex flex-col gap-4" onSubmit={handleSubmit}>
      <TextField
        label={backendAuthEnabled ? 'Email' : 'Fictional email'}
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        hint={
          backendAuthEnabled
            ? 'Use the email address associated with your account.'
            : 'Do not enter a real customer email during foundation testing.'
        }
        required
      />
      <TextField
        label="Password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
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
        hint={
          backendAuthEnabled
            ? 'Enter your account password.'
            : 'Checked only for length. It is not stored or sent to a server.'
        }
        required
        minLength={8}
      />
      {role === 'customer' ? (
        <fieldset className="flex gap-4 text-sm">
          <legend className="mb-2 font-label text-sm font-semibold">
            Account context
          </legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              checked={accountMode === 'demo'}
              onChange={() => setAccountMode('demo')}
            />
            Demo
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="mode"
              checked={accountMode === 'live'}
              onChange={() => setAccountMode('live')}
            />
            Live (disabled)
          </label>
        </fieldset>
      ) : null}
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? 'Signing in…' : 'Login'}
      </Button>
    </form>
  )
}
