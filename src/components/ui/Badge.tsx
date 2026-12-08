import type { ReactNode } from 'react'
import { classNames } from '../../utils/format'

type Tone = 'positive' | 'negative' | 'warning' | 'neutral'

const tones: Record<Tone, string> = {
  positive: 'border-positive/30 bg-positive/12 text-positive',
  negative: 'border-negative/30 bg-negative/12 text-negative',
  warning: 'border-warning/30 bg-warning/12 text-warning',
  neutral: 'border-white/10 bg-surface-high text-on-surface-variant',
}

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: Tone
  children: ReactNode
}) {
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 label-micro transition-colors duration-200 ease-out',
        tones[tone],
      )}
    >
      {children}
    </span>
  )
}
