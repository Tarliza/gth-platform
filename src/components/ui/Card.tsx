import type { CSSProperties, ReactNode } from 'react'
import { classNames } from '../../utils/format'

export function Card({
  children,
  className,
  style,
  interactive = false,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  interactive?: boolean
}) {
  return (
    <section
      className={classNames(
        'glass-panel p-6',
        interactive && 'gth-interactive-card',
        className,
      )}
      style={style}
    >
      {children}
    </section>
  )
}
