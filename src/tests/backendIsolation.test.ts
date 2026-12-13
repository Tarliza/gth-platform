/// <reference types="node" />

import { createElement } from 'react'
import { PassThrough } from 'node:stream'
import { renderToPipeableStream } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { ToastProvider } from '../components/ui/Toast'
import { routes } from '../config/routes'
import { AppRoutes } from '../routes/AppRoutes'
import { authService } from '../services/authService'

function renderRoute(path: string) {
  const route = createElement(ToastProvider, {
    children: createElement(
      MemoryRouter,
      { initialEntries: [path] },
      createElement(AppRoutes),
    ),
  })

  return new Promise<string>((resolve, reject) => {
    const output = new PassThrough()
    const chunks: string[] = []
    output.setEncoding('utf8')
    output.on('data', (chunk: string) => chunks.push(chunk))
    output.on('end', () => resolve(chunks.join('')))
    output.on('error', reject)
    const stream = renderToPipeableStream(route, {
      onAllReady: () => stream.pipe(output),
      onError: reject,
    })
  })
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('keeps the public demo accessible without auth, storage or backend requests', async () => {
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_SUPABASE_URL', 'https://abcdefghijklmnopqrst.supabase.co')
  vi.stubEnv(
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'sb_publishable_syntheticexamplekey123456',
  )
  const fetch = vi.fn()
  const getItem = vi.fn()
  const setItem = vi.fn()
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('sessionStorage', { getItem, setItem })

  expect(await renderRoute(routes.demo.root)).toContain('Interactive Demo')
  expect(authService.readSession()).toBeNull()
  expect(fetch).not.toHaveBeenCalled()
  expect(getItem).not.toHaveBeenCalled()
  expect(setItem).not.toHaveBeenCalled()
}, 10_000)

it.each([routes.login, routes.admin.login])(
  'renders the standard login route %s without a silent no-op',
  async (path) => {
    const rendered = await renderRoute(path)
    expect(rendered).toContain(
      path === routes.login ? 'Account type' : 'Administrator sign-in',
    )
    expect(rendered).toContain('Login')
  },
)

it.each([routes.customer.root, routes.admin.root])(
  'blocks protected production route %s even with a fictional session',
  async (path) => {
    vi.stubEnv('PROD', true)
    const getItem = vi.fn(() =>
      JSON.stringify({
        role: 'administrator',
        accountMode: 'demo',
        displayName: 'Fictional',
        fictional: true,
      }),
    )
    vi.stubGlobal('sessionStorage', { getItem })

    // Protected routes wait for backend session restoration before redirecting.
    const rendered = await renderRoute(path)
    expect(rendered).toContain('Restoring session')
    expect(rendered).not.toContain('Administrator Overview')
    expect(authService.readSession()).toBeNull()
    expect(getItem).not.toHaveBeenCalled()
  },
)
