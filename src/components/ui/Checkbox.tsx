import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  label: string
  description?: string
}

export function Checkbox({ label, description, id, ...props }: CheckboxProps) {
  const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label
      htmlFor={fieldId}
      className="flex cursor-pointer items-start gap-3 text-left"
    >
      <input
        id={fieldId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-panel accent-primary-container"
        {...props}
      />
      <span className="flex flex-col">
        <span className="text-sm font-medium text-on-surface">{label}</span>
        {description ? (
          <span className="text-xs text-text-muted">{description}</span>
        ) : null}
      </span>
    </label>
  )
}
