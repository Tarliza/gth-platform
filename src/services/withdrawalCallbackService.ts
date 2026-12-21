import { getSupabaseClient } from './supabaseClient'

export interface WithdrawalCallbackRequest {
  fullName: string
  email: string
  amountZar: number | null
  note: string | null
}

export async function createWithdrawalCallbackRequest(
  request: WithdrawalCallbackRequest,
) {
  const client = getSupabaseClient()
  if (!client)
    throw new Error('Support callback is pending Supabase configuration.')
  const { data: authData, error: authError } = await client.auth.getUser()
  if (authError || !authData.user)
    throw new Error('Authentication is required for a callback request.')
  const { error } = await client.from('withdrawal_callback_requests').insert({
    user_id: authData.user.id,
    full_name: request.fullName,
    email: request.email,
    amount_zar: request.amountZar,
    note: request.note,
  })
  if (error) throw error
}
