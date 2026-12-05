import { describe, expect, it } from 'vitest'
import { readEnvironment } from '../config/env'
import { routes } from '../config/routes'
import { accountService } from '../services/accountService'
import { authService, canUseDevAuth } from '../services/authService'
import { marketDataService } from '../services/marketDataService'
import { platformStatusService } from '../services/platformStatusService'
import { tradingService } from '../services/tradingService'
import { formatSignedPercent } from '../utils/format'

describe('GTH frontend foundation & safety safeguards', () => {
  it('formats signed percentages for fictional quotes', () => {
    expect(formatSignedPercent(5.2)).toBe('+5.20%')
    expect(formatSignedPercent(-1)).toBe('-1.00%')
  })

  it('ignores client environment values that could imply financial integrations', () => {
    const environment = readEnvironment({
      VITE_LIVE_TRADING_ENABLED: 'true',
      VITE_API_BASE_URL: 'https://api.example.test',
    })
    expect(environment).not.toHaveProperty('liveTradingEnabled')
    expect(environment).not.toHaveProperty('apiBaseUrl')
    expect(readEnvironment({ VITE_COMING_SOON: 'true' }).comingSoon).toBe(true)
  })

  it('hard-disables order preview and submission', async () => {
    const preview = await tradingService.previewOrder({
      symbol: 'BTC/USD',
      side: 'buy',
      orderType: 'market',
      quantity: 1,
      mode: 'demo',
    })
    expect(preview.accepted).toBe(false)

    const result = await tradingService.submitOrder({
      symbol: 'BTC/USD',
      side: 'buy',
      orderType: 'limit',
      quantity: 1,
      mode: 'live',
    })
    expect(result.status).toBe('disabled')
  })

  it('keeps Live and Demo account snapshots strictly separated', async () => {
    const demo = await accountService.getSnapshot('demo')
    const live = await accountService.getSnapshot('live')

    expect(demo.mode).toBe('demo')
    expect(demo.fictional).toBe(true)
    expect(demo.tradingEnabled).toBe(false)

    expect(live.mode).toBe('live')
    expect(live.tradingEnabled).toBe(false)
    expect(live.displayBalanceLabel).toContain('Unavailable')
    expect(live.zarBalanceLabel).toContain('Unavailable')
    expect(live.usdBalanceLabel).toContain('Unavailable')
    expect(live.displayBalanceLabel).not.toBe(demo.displayBalanceLabel)
  })

  it('fails closed for development authentication in production builds', () => {
    expect(canUseDevAuth(true)).toBe(false)
    expect(canUseDevAuth(false)).toBe(true)
  })

  it('validates sign-in inputs in development auth', async () => {
    await expect(
      authService.signIn({
        email: 'invalid-email',
        password: 'short',
        role: 'customer',
        accountMode: 'demo',
      }),
    ).rejects.toThrow()
  })

  it('provides fictional market fixtures across all six asset classes', async () => {
    const quotes = await marketDataService.listQuotes()
    const categories = new Set(quotes.map((q) => q.assetClass))
    expect(categories.has('Stocks')).toBe(true)
    expect(categories.has('Cryptocurrency')).toBe(true)
    expect(categories.has('Real estate')).toBe(true)
    expect(categories.has('Forex')).toBe(true)
    expect(categories.has('Indices')).toBe(true)
    expect(categories.has('Commodities')).toBe(true)
  })

  it('reports all external financial integrations as unconfigured', () => {
    const items = platformStatusService.describeIntegrations()
    expect(items.length).toBeGreaterThanOrEqual(4)
    expect(items.every((item) => item.configured === false)).toBe(true)
  })

  it('defines distinct public, customer, and admin route namespaces', () => {
    expect(routes.customer.root.startsWith('/app')).toBe(true)
    expect(routes.admin.root.startsWith('/admin')).toBe(true)
    expect(routes.comingSoon).toBe('/coming-soon')
  })
})
