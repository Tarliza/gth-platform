import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import {
  readSupabaseConfiguration,
  type SupabaseEnvironment,
} from '../config/supabase.ts'
import type { Database } from '../types/database'

let client: SupabaseClient<Database> | undefined

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (client) return client
  const config = readSupabaseConfiguration()
  if (config.status !== 'configured') return null

  client = createClient<Database>(config.url, config.publishableKey, {
    auth: {
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
  return client
}

export type SupabaseConnectivity =
  'missing' | 'invalid' | 'reachable' | 'key-rejected' | 'unavailable'

export async function verifySupabaseConnectivity(
  source?: SupabaseEnvironment,
): Promise<SupabaseConnectivity> {
  const config = readSupabaseConfiguration(source)
  if (config.status !== 'configured') return config.status

  try {
    const response = await fetch(new URL('/auth/v1/settings', config.url), {
      headers: { apikey: config.publishableKey },
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    })
    await response.body?.cancel()
    if (response.ok) return 'reachable'
    if (response.status === 401 || response.status === 403)
      return 'key-rejected'
    return 'unavailable'
  } catch {
    return 'unavailable'
  }
}
