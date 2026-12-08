import type { SelectHTMLAttributes } from 'react'
import { classNames } from '../../utils/format'

export interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: SelectOption[]
  hint?: string
  error?: string
}

export function SelectField({
  label,
  options,
  hint,
  error,
  id,
  className,
  ...props
}: SelectFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label className="flex flex-col gap-1 text-left" htmlFor={fieldId}>
      <span className="font-label text-sm font-semibold text-on-surface">
        {label}
      </span>
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        className={classNames(
          'min-h-10 rounded-md border bg-panel px-3 py-2 text-sm text-on-surface outline-none transition-[border-color,box-shadow] duration-200 ease-out focus:ring-1',
          error
            ? 'border-negative focus:border-negative focus:ring-negative'
            : 'border-white/12 focus:border-primary-container focus:ring-primary-container',
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-panel text-on-surface"
          >
            {opt.label}
          </option>
        ))}
      </select>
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
