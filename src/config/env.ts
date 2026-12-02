export interface AppEnvironment {
  appName: string
  comingSoon: boolean
  liveTradingEnabled: boolean
  apiBaseUrl: string
}

function readFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') {
    return fallback
  }
  return value === 'true' || value === '1'
}

export function readEnvironment(
  source: Record<string, string | undefined> = import.meta.env,
): AppEnvironment {
  return {
    appName: source.VITE_APP_NAME?.trim() || 'Global Trade Hyperliquid',
    comingSoon: readFlag(source.VITE_COMING_SOON, false),
    liveTradingEnabled: readFlag(source.VITE_LIVE_TRADING_ENABLED, false),
    apiBaseUrl: source.VITE_API_BASE_URL?.trim() ?? '',
  }
}

export const appEnvironment = readEnvironment()
