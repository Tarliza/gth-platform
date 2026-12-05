export interface AppEnvironment {
  appName: string
  comingSoon: boolean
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
  }
}

export const appEnvironment = readEnvironment()
