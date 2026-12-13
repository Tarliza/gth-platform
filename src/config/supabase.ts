export type SupabaseConfiguration =
  | { status: 'missing' | 'invalid' }
  | { status: 'configured'; url: string; publishableKey: string }

export interface SupabaseEnvironment {
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

export function readSupabaseConfiguration(
  source: SupabaseEnvironment = import.meta.env,
): SupabaseConfiguration {
  const url = source.VITE_SUPABASE_URL?.trim()
  const publishableKey = source.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url && !publishableKey) return { status: 'missing' }
  if (!url || !publishableKey?.match(/^sb_publishable_[A-Za-z0-9_-]{20,}$/)) {
    return { status: 'invalid' }
  }

  try {
    const parsed = new URL(url)
    const hosted =
      parsed.protocol === 'https:' &&
      /^[a-z0-9]{20}\.supabase\.co$/.test(parsed.hostname) &&
      !parsed.port
    const local =
      parsed.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)

    if (
      (!hosted && !local) ||
      parsed.username ||
      parsed.password ||
      url.replace(/\/$/, '') !== parsed.origin
    ) {
      return { status: 'invalid' }
    }

    return { status: 'configured', url: parsed.origin, publishableKey }
  } catch {
    return { status: 'invalid' }
  }
}
