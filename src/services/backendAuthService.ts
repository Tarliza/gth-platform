import type { AuthResponse, User } from '@supabase/supabase-js'
import { getSupabaseClient } from './supabaseClient'
import type { AccountStatus, BackendSession } from '../types/backendAuth'
import type { BackendAuthService } from '../types/services'

function requireClient() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Backend authentication is not configured.')
  return client
}

function mapSession(
  user: User,
  role: string,
  accountStatus: AccountStatus | null,
): BackendSession {
  const metadata = user.user_metadata as {
    display_name?: string
    full_name?: string
  }
  return {
    userId: user.id,
    email: user.email ?? null,
    role: role === 'administrator' ? 'administrator' : 'customer',
    accountMode: 'live',
    displayName:
      metadata.display_name?.trim() ||
      metadata.full_name?.trim() ||
      user.email ||
      'GTH customer',
    simulated: false,
    roles: role === 'administrator' ? ['administrator'] : ['customer'],
    accountStatus,
  }
}

function requireTrustedRole(role: string | null): string {
  if (role !== 'customer' && role !== 'administrator') {
    throw new Error('Account onboarding is incomplete. Please sign in again.')
  }
  return role
}

async function readAccountStatus(
  client: NonNullable<ReturnType<typeof getSupabaseClient>>,
  role: string,
): Promise<AccountStatus | null> {
  if (role === 'administrator') return null
  const result = await client
    .from('customer_account_status')
    .select('status')
    .maybeSingle()
  if (result.error) throw new Error(result.error.message)
  if (!result.data)
    throw new Error('Account onboarding is incomplete. Please sign in again.')
  return result.data.status as AccountStatus
}

async function requireAuthResponse(response: AuthResponse) {
  if (response.error) throw new Error(response.error.message)
  if (!response.data.user)
    throw new Error('Authentication did not return a user.')
  return response.data
}

export const backendAuthService: BackendAuthService = {
  async readSession() {
    const client = requireClient()
    const { data, error } = await client.auth.getSession()
    if (error) throw new Error(error.message)
    if (!data.session?.user) return null
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    const trustedRole = requireTrustedRole(role.data)
    return mapSession(
      data.session.user,
      trustedRole,
      await readAccountStatus(client, trustedRole),
    )
  },
  async register(credentials) {
    const client = requireClient()
    const fullName = credentials.fullName.trim()
    const idNumber = credentials.idNumber.trim()
    const country = credentials.country.trim()
    const cellphoneNumber = credentials.cellphoneNumber.trim()
    const preferredCurrency =
      credentials.preferredCurrency === 'USD' ? 'USD' : 'ZAR'
    const displayName = credentials.displayName?.trim() || fullName
    const result = await requireAuthResponse(
      await client.auth.signUp({
        email: credentials.email.trim(),
        password: credentials.password,
        options: {
          data: {
            display_name: displayName,
            full_name: fullName,
            id_number: idNumber,
            country,
            cellphone_number: cellphoneNumber,
            preferred_currency: preferredCurrency,
          },
        },
      }),
    )
    if (result.session) {
      const provision = await client.rpc('provision_my_account', {
        display_name: displayName,
        full_name: fullName,
        id_number: idNumber,
        country,
        cellphone_number: cellphoneNumber,
      })
      if (provision.error) throw new Error(provision.error.message)
      const preference = await client
        .from('user_preferences')
        .update({ preferred_currency: preferredCurrency })
        .eq('user_id', result.user.id)
      if (preference.error) throw new Error(preference.error.message)
    }
    return result.session ? 'signed_in' : 'verification_required'
  },
  async signIn(credentials) {
    const client = requireClient()
    const result = await requireAuthResponse(
      await client.auth.signInWithPassword({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
    )
    const metadata = result.user.user_metadata as Record<string, unknown>
    const provision = await client.rpc('provision_my_account', {
      display_name:
        typeof metadata.display_name === 'string'
          ? metadata.display_name
          : null,
      full_name:
        typeof metadata.full_name === 'string' ? metadata.full_name : null,
      id_number:
        typeof metadata.id_number === 'string' ? metadata.id_number : null,
      country: typeof metadata.country === 'string' ? metadata.country : null,
      cellphone_number:
        typeof metadata.cellphone_number === 'string'
          ? metadata.cellphone_number
          : null,
    })
    if (provision.error) throw new Error(provision.error.message)
    const preferredCurrency =
      metadata.preferred_currency === 'USD' ? 'USD' : 'ZAR'
    const preference = await client
      .from('user_preferences')
      .update({ preferred_currency: preferredCurrency })
      .eq('user_id', result.user.id)
    if (preference.error) throw new Error(preference.error.message)
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    const trustedRole = requireTrustedRole(role.data)
    return mapSession(
      result.user,
      trustedRole,
      await readAccountStatus(client, trustedRole),
    )
  },
  async signOut() {
    const { error } = await requireClient().auth.signOut()
    if (error) throw new Error(error.message)
  },
  async requestPasswordRecovery(email) {
    const { error } = await requireClient().auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      },
    )
    if (error) throw new Error(error.message)
  },
  async completePasswordRecovery(newPassword) {
    const { error } = await requireClient().auth.updateUser({
      password: newPassword,
    })
    if (error) throw new Error(error.message)
  },
  async signInAdministrator(credentials) {
    const client = requireClient()
    const result = await requireAuthResponse(
      await client.auth.signInWithPassword({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
    )
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    const trustedRole = requireTrustedRole(role.data)
    const session = mapSession(
      result.user,
      trustedRole,
      await readAccountStatus(client, trustedRole),
    )
    if (session.role !== 'administrator') {
      await this.signOut()
      throw new Error(
        'Administrator access is restricted to provisioned operator accounts.',
      )
    }
    return session
  },
}
