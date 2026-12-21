import { getSupabaseClient } from './supabaseClient'

export async function readCustomerAccount(userId: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase is not configured')
  const [profile, status, preferences] = await Promise.all([
    client.from('customer_profiles').select('*').eq('user_id', userId).single(),
    client
      .from('customer_account_status')
      .select('*')
      .eq('user_id', userId)
      .single(),
    client.from('user_preferences').select('*').eq('user_id', userId).single(),
  ])
  if (profile.error) throw profile.error
  if (status.error) throw status.error
  if (preferences.error) throw preferences.error
  return {
    profile: profile.data,
    status: status.data,
    preferences: preferences.data,
  }
}

export async function updateCustomerProfile(
  userId: string,
  displayName: string,
) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase is not configured')
  const normalizedName = displayName.trim()
  const { data, error } = await client
    .from('customer_profiles')
    .update({ display_name: normalizedName })
    .eq('user_id', userId)
    .select()
    .single()
  if (error) throw error
  const metadataUpdate = await client.auth.updateUser({
    data: { display_name: normalizedName },
  })
  if (metadataUpdate.error) throw metadataUpdate.error
  return data
}

export async function updateCustomerTheme(
  userId: string,
  theme: 'system' | 'light' | 'dark',
) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase is not configured')
  const { data, error } = await client
    .from('user_preferences')
    .update({ theme })
    .eq('user_id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCustomerPreferences(
  userId: string,
  preferredCurrency: 'ZAR' | 'USD',
) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase is not configured')
  const { data, error } = await client
    .from('user_preferences')
    .update({ preferred_currency: preferredCurrency })
    .eq('user_id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}
