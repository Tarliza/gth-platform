import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { classNames } from '../../utils/format'

type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  children: ReactNode
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-action text-on-primary-container shadow-glow hover:bg-action-hover font-semibold',
  secondary:
    'bg-panel-raised text-text-primary border border-white/10 hover:border-secondary/45',
  destructive: 'bg-negative-container text-on-negative-container shadow-danger',
  ghost: 'bg-transparent text-on-surface-variant hover:text-on-surface',
}

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(
        'gth-button inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 font-label text-sm disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
