import { getSupabaseClient } from './supabaseClient'

export async function createSupportTicket(input: {
  email: string
  subject: string
  message: string
  userId?: string | null
  channel?: 'ticket' | 'chat'
}) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Support service is not configured.')
  const { data, error } = await client
    .from('support_tickets')
    .insert({
      email: input.email.trim(),
      subject: input.subject.trim() || 'Customer enquiry',
      message: input.message.trim(),
      source: 'customer_app',
      user_id: input.userId ?? null,
      channel: input.channel ?? 'ticket',
    })
    .select('*')
    .single()
  if (error) throw error
  return data
}
