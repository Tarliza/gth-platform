import { getSupabaseClient } from './supabaseClient'

export type AdminCustomer = {
  user_id: string
  display_name: string | null
  status: string
  created_at: string
  updated_at: string
}

export type AdminAuditEvent = {
  id: string
  actor_user_id: string | null
  subject_user_id: string | null
  action: string
  occurred_at: string
}

export type AdminFinanceBalance = {
  user_id: string
  user_email: string | null
  user_name: string | null
  account_status: string | null
  available_balance_zar: number
  updated_at: string
}

function client() {
  const value = getSupabaseClient()
  if (!value) throw new Error('Supabase is not configured')
  return value
}

export async function listCustomers() {
  const { data, error } = await client().rpc('admin_list_customers')
  if (error) throw error
  return data as AdminCustomer[]
}

export async function setAccountStatus(
  userId: string,
  status: 'active' | 'suspended' | 'closed',
) {
  const { data, error } = await client().rpc('admin_set_account_status', {
    target_user_id: userId,
    next_status: status,
  })
  if (error) throw error
  return data
}

export async function listAuditEvents(limit = 50) {
  const { data, error } = await client().rpc('admin_list_audit_events', {
    limit_count: limit,
  })
  if (error) throw error
  return data as AdminAuditEvent[]
}

export async function listFinanceBalances() {
  const { data, error } = await client().rpc('admin_list_finance_balances')
  if (error) throw error
  return (data ?? []) as AdminFinanceBalance[]
}
