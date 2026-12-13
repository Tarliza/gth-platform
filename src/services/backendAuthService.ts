import type { AuthResponse, User } from '@supabase/supabase-js'
import { getSupabaseClient } from './supabaseClient'
import type { BackendSession, MfaStatus } from '../types/backendAuth'
import type { BackendAuthService } from '../types/services'

function requireClient() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Backend authentication is not configured.')
  return client
}

function mapSession(user: User, role: string | null, assuranceLevel: 'aal1' | 'aal2'): BackendSession {
  return {
    userId: user.id,
    email: user.email ?? null,
    role: role === 'administrator' ? 'administrator' : 'customer',
    accountMode: 'live',
    displayName: user.email ?? 'GTH customer',
    fictional: false,
    roles: role === 'administrator' ? ['administrator'] : ['customer'],
    assuranceLevel,
  }
}

async function assuranceLevel() {
  const { data, error } = await requireClient().auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) throw new Error(error.message)
  return data.currentLevel === 'aal2' ? 'aal2' : 'aal1'
}

async function requireAuthResponse(response: AuthResponse) {
  if (response.error) throw new Error(response.error.message)
  if (!response.data.user) throw new Error('Authentication did not return a user.')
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
    return mapSession(data.session.user, role.data, await assuranceLevel())
  },
  async register(credentials) {
    const client = requireClient()
    const result = await requireAuthResponse(await client.auth.signUp({
      email: credentials.email.trim(),
      password: credentials.password,
      options: {
        data: credentials.displayName?.trim()
          ? { display_name: credentials.displayName.trim() }
          : undefined,
      },
    }))
    if (result.session) {
      const provision = await client.rpc('provision_my_account', {
        display_name: credentials.displayName?.trim() || null,
      })
      if (provision.error) throw new Error(provision.error.message)
    }
    return result.session ? 'signed_in' : 'verification_required'
  },
  async signIn(credentials) {
    const client = requireClient()
    const result = await requireAuthResponse(await client.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    }))
    const provision = await client.rpc('provision_my_account', {
      display_name: null,
    })
    if (provision.error) throw new Error(provision.error.message)
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    return mapSession(result.user, role.data, await assuranceLevel())
  },
  async signOut() {
    const { error } = await requireClient().auth.signOut()
    if (error) throw new Error(error.message)
  },
  async requestPasswordRecovery(email) {
    const { error } = await requireClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw new Error(error.message)
  },
  async completePasswordRecovery(newPassword) {
    const { error } = await requireClient().auth.updateUser({ password: newPassword })
    if (error) throw new Error(error.message)
  },
  async signInAdministrator(credentials) {
    const client = requireClient()
    const result = await requireAuthResponse(await client.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    }))
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    const session = mapSession(result.user, role.data, await assuranceLevel())
    if (session.role !== 'administrator') {
      await this.signOut()
      throw new Error('Administrator access is restricted to provisioned operator accounts.')
    }
    return session
  },
  async getMfaStatus(): Promise<MfaStatus> {
    const client = requireClient()
    const { data: factors, error } = await client.auth.mfa.listFactors()
    if (error) throw new Error(error.message)
    const aal = await client.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aal.error) throw new Error(aal.error.message)
    const factor = factors.totp.find((item) => item.status === 'verified') ?? factors.totp[0]
    return {
      enabled: factors.totp.some((item) => item.status === 'verified'),
      factorId: factor?.id ?? null,
      currentLevel: aal.data.currentLevel === 'aal2' ? 'aal2' : 'aal1',
      nextLevel: aal.data.nextLevel === 'aal2' ? 'aal2' : 'aal1',
    }
  },
  async enrollMfa() {
    const { data, error } = await requireClient().auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'GTH administrator authenticator',
    })
    if (error) throw new Error(error.message)
    return { factorId: data.id, uri: data.totp.uri, secret: data.totp.secret }
  },
  async verifyMfa(factorId, code) {
    const client = requireClient()
    const challenge = await client.auth.mfa.challenge({ factorId })
    if (challenge.error) throw new Error(challenge.error.message)
    const result = await client.auth.mfa.verify({ factorId, challengeId: challenge.data.id, code })
    if (result.error) throw new Error(result.error.message)
    const { data: user, error } = await client.auth.getUser()
    if (error || !user.user) throw new Error(error?.message ?? 'MFA verification did not return a user.')
    const role = await client.rpc('current_user_role')
    if (role.error) throw new Error(role.error.message)
    return mapSession(user.user, role.data, 'aal2')
  },
}
