import { afterEach, describe, expect, it, vi } from 'vitest'
import { readSupabaseConfiguration } from '../config/supabase'

const url = 'https://abcdefghijklmnopqrst.supabase.co'
const key = 'sb_publishable_syntheticexamplekey123456'
const env = { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key }

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('Supabase foundation', () => {
  it('accepts a hosted project or loopback and normalizes a trailing slash', () => {
    expect(
      readSupabaseConfiguration({ ...env, VITE_SUPABASE_URL: url + '/' }),
    ).toEqual({
      status: 'configured',
      url,
      publishableKey: key,
    })
    expect(
      readSupabaseConfiguration({
        ...env,
        VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      }).status,
    ).toBe('configured')
  })

  it.each([
    { ...env, VITE_SUPABASE_URL: 'http://example.test' },
    { ...env, VITE_SUPABASE_URL: url + '?secret=example' },
    { ...env, VITE_SUPABASE_URL: url + '/auth/v1' },
    {
      ...env,
      VITE_SUPABASE_URL: 'https://user:pass@abcdefghijklmnopqrst.supabase.co',
    },
    {
      ...env,
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_syntheticexamplekey123456',
    },
    { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  ])('fails closed with a sanitized invalid status', (source) => {
    expect(readSupabaseConfiguration(source)).toEqual({ status: 'invalid' })
  })

  it('handles absent config without constructing a client or making a request', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { getSupabaseClient, verifySupabaseConnectivity } =
      await import('../services/supabaseClient')
    expect(getSupabaseClient()).toBeNull()
    await expect(verifySupabaseConnectivity()).resolves.toBe('missing')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('reuses a typed client with no session or automatic network activity', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', url)
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', key)
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { getSupabaseClient } = await import('../services/supabaseClient')
    const client = getSupabaseClient()
    expect(client).not.toBeNull()
    expect(getSupabaseClient()).toBe(client)
    expect((await client?.auth.getSession())?.data.session).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('checks Auth without sending cookies, following redirects or returning details', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('discarded', { status: 200 }))
      .mockResolvedValueOnce(new Response('discarded', { status: 401 }))
      .mockRejectedValueOnce(new Error('discarded'))
    vi.stubGlobal('fetch', fetch)
    const { verifySupabaseConnectivity } =
      await import('../services/supabaseClient')
    await expect(verifySupabaseConnectivity(env)).resolves.toBe('reachable')
    await expect(verifySupabaseConnectivity(env)).resolves.toBe('key-rejected')
    await expect(verifySupabaseConnectivity(env)).resolves.toBe('unavailable')
    expect(fetch).toHaveBeenCalledWith(
      new URL('/auth/v1/settings', url),
      expect.objectContaining({
        headers: { apikey: key },
        credentials: 'omit',
        redirect: 'error',
      }),
    )
  })
})
