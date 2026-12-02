import type { ReactNode } from 'react'
import { classNames } from '../../utils/format'

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={classNames('glass-panel p-6', className)}>
      {children}
    </section>
  )
}
