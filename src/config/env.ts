export interface AppEnvironment {
  appName: string
  comingSoon: boolean
  hqImageUrl: string | null
  externalTradeUrl: string | null
  supportEmail: string
  supportPhone: string | null
  supportWhatsapp: string | null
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
    hqImageUrl: source.VITE_HQ_IMAGE_URL?.trim() || null,
    externalTradeUrl: source.VITE_EXTERNAL_TRADE_URL?.trim() || null,
    supportEmail:
      source.VITE_SUPPORT_EMAIL?.trim() || 'support@globaltradehyperliquid.com',
    supportPhone: source.VITE_SUPPORT_PHONE?.trim() || null,
    supportWhatsapp: source.VITE_SUPPORT_WHATSAPP?.trim() || null,
  }
}

export const appEnvironment = readEnvironment()
