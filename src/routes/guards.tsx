import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import { appEnvironment } from '../config/env'
import { routes } from '../config/routes'
import { useSession } from '../hooks/useSession'
import type { UserRole } from '../types/domain'

const publicExempt = new Set<string>([
  routes.comingSoon,
  routes.login,
  routes.register,
  routes.verifyEmail,
  routes.forgotPassword,
  routes.resetPassword,
  routes.recover,
  routes.sessionExpired,
  routes.accountSuspended,
  routes.accessDenied,
  routes.maintenance,
  routes.unavailable,
  routes.admin.login,
])

export function ComingSoonGate() {
  const location = useLocation()
  const gated =
    appEnvironment.comingSoon &&
    !publicExempt.has(location.pathname) &&
    !location.pathname.startsWith('/app') &&
    !location.pathname.startsWith('/admin')

  if (gated) {
    return <Navigate to={routes.comingSoon} replace />
  }
  return <Outlet />
}

export function RequireRole({ role }: { role: UserRole }) {
  const { session, loading } = useSession()
  const location = useLocation()
  if (loading) return <Spinner label="Restoring session" />
  if (!session || session.role !== role) {
    const target = role === 'administrator' ? routes.admin.login : routes.login
    return <Navigate to={target} replace state={{ from: location.pathname }} />
  }
  if (
    role === 'customer' &&
    'accountStatus' in session &&
    session.accountStatus !== 'active'
  ) {
    return <Navigate to={routes.accountSuspended} replace />
  }
  return <Outlet />
}
