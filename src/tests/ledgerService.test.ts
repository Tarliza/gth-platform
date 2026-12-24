import { afterEach, describe, expect, it, vi } from 'vitest'

const url = 'https://abcdefghijklmnopqrst.supabase.co'
const key = 'sb_publishable_syntheticexamplekey123456'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('customer cash ledger service', () => {
  it('loads the newest ledger rows with a bounded query', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', url)
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', key)
    const row = {
      id: 'entry-1',
      user_id: 'user-1',
      transfer_id: 'transfer-1',
      entry_type: 'deposit_credit',
      amount_zar: 125,
      balance_delta_zar: 125,
      created_at: '2026-12-24T08:00:00.000Z',
      metadata: {},
    }
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([row]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetch)

    const { listMyLedgerEntries } = await import('../services/transferService')
    await expect(listMyLedgerEntries(5)).resolves.toEqual([row])

    const requestUrl = new URL(String(fetch.mock.calls[0]?.[0]))
    expect(requestUrl.pathname).toBe('/rest/v1/ledger_entries')
    expect(requestUrl.searchParams.get('order')).toBe('created_at.desc')
    expect(requestUrl.searchParams.get('limit')).toBe('5')
  })

  it('rejects invalid limits before making a request', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { listMyLedgerEntries } = await import('../services/transferService')

    await expect(listMyLedgerEntries(101)).rejects.toThrow(RangeError)
    expect(fetch).not.toHaveBeenCalled()
  })
})
