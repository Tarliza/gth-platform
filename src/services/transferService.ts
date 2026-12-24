import { getSupabaseClient } from './supabaseClient'
import type { Database } from '../types/database'

export type LedgerEntry = Database['public']['Tables']['ledger_entries']['Row']

export type BankDetails = {
  account_holder: string
  bank: string
  account_number: string
  account_type: string
  branch_code: string
  universal_branch_code: string
}

export type TransferRequest = {
  id: string
  user_id: string
  transfer_type: 'DEPOSIT' | 'WITHDRAWAL'
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  amount_zar: number
  reference_code: string
  reference_used: string
  note: string | null
  pop_path: string | null
  withdrawal_bank_name: string | null
  withdrawal_account_holder: string | null
  withdrawal_account_number: string | null
  withdrawal_branch_code: string | null
  withdrawal_account_type: string | null
  rejection_reason: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
}

export type AdminTransferRequest = TransferRequest & {
  user_email: string | null
  user_name: string | null
}

function client() {
  const value = getSupabaseClient()
  if (!value) throw new Error('Supabase is not configured')
  return value
}

export function newDepositReference() {
  return `GTH-${crypto.randomUUID().replaceAll('-', '').slice(0, 10).toUpperCase()}`
}

export async function getBankDetails() {
  const { data, error } = await client().rpc('get_eft_bank_details')
  if (error) throw error
  return data as BankDetails
}

export async function uploadPop(userId: string, file: File, requestId: string) {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png']
  if (!allowed.includes(file.type))
    throw new Error('POP must be a PDF, JPG, or PNG file.')
  if (file.size > 5 * 1024 * 1024)
    throw new Error('POP must be 5MB or smaller.')
  const extension = file.name.split('.').pop()?.toLowerCase() ?? 'bin'
  const path = `${userId}/${requestId}.${extension}`
  const { error } = await client()
    .storage.from('transfer-pop')
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    })
  if (error) throw error
  return path
}

export async function createDepositRequest(input: {
  amount: number
  reference: string
  note: string
  popPath: string | null
}) {
  const { data, error } = await client().rpc('create_deposit_request', {
    request_amount: input.amount,
    request_reference: input.reference,
    request_note: input.note || null,
    request_pop_path: input.popPath,
  })
  if (error) throw error
  return data as TransferRequest
}

export async function createWithdrawalRequest(input: {
  amount: number
  bankName: string
  accountHolder: string
  accountNumber: string
  branchCode: string
  accountType: 'Current' | 'Savings'
  note: string
}) {
  const { data, error } = await client().rpc('create_withdrawal_request', {
    request_amount: input.amount,
    request_bank_name: input.bankName,
    request_account_holder: input.accountHolder,
    request_account_number: input.accountNumber,
    request_branch_code: input.branchCode,
    request_account_type: input.accountType,
    request_note: input.note || null,
  })
  if (error) throw error
  return data as TransferRequest
}

export async function listMyTransferRequests() {
  const { data, error } = await client().rpc('list_my_transfer_requests')
  if (error) throw error
  return (data ?? []) as TransferRequest[]
}

export async function getMyAvailableBalance() {
  const { data, error } = await client().rpc('get_my_available_balance')
  if (error) throw error
  return Number(data ?? 0)
}

export async function listMyLedgerEntries(limit = 100) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new RangeError('Ledger entry limit must be between 1 and 100.')
  }
  const { data, error } = await client()
    .from('ledger_entries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function listAdminTransferRequests(
  type: string | null,
  status: string | null,
) {
  const { data, error } = await client().rpc('admin_list_transfer_requests', {
    request_type: type,
    request_status: status,
  })
  if (error) throw error
  return (data ?? []) as AdminTransferRequest[]
}

export async function reviewTransfer(
  id: string,
  status: 'APPROVED' | 'REJECTED',
  reason?: string,
) {
  const { data, error } = await client().rpc('admin_review_transfer', {
    request_id: id,
    next_status: status,
    reason: reason || null,
  })
  if (error) throw error
  return data as TransferRequest
}

export async function createPopSignedUrl(path: string) {
  const { data, error } = await client()
    .storage.from('transfer-pop')
    .createSignedUrl(path, 300)
  if (error) throw error
  return data.signedUrl
}
