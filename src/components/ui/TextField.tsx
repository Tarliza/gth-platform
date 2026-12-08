import type { InputHTMLAttributes } from 'react'
import { classNames } from '../../utils/format'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
}

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: TextFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label className="flex flex-col gap-1 text-left" htmlFor={fieldId}>
      <span className="font-label text-sm font-semibold text-on-surface">
        {label}
      </span>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        className={classNames(
          'tabular-figures min-h-10 w-full rounded-md border bg-panel px-3 py-2 text-on-surface outline-none transition-[border-color,box-shadow] duration-200 ease-out focus:ring-1',
          error
            ? 'border-negative focus:border-negative focus:ring-negative'
            : 'border-white/12 focus:border-primary-container focus:ring-primary-container',
          className,
        )}
        {...props}
      />
      {error ? (
        <span className="text-xs text-negative" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="text-xs text-text-muted">{hint}</span>
      ) : null}
    </label>
  )
}
