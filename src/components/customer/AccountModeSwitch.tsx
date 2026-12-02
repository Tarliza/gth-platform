import type { AccountMode } from '../../types/domain'

export function AccountModeSwitch({
  mode,
  onChange,
}: {
  mode: AccountMode
  onChange: (mode: AccountMode) => void
}) {
  return (
    <div
      className="inline-flex rounded-full bg-surface-mid p-1"
      role="group"
      aria-label="Account mode"
    >
      {(['demo', 'live'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={mode === option}
          className={
            mode === option
              ? 'rounded-full bg-primary-container px-3 py-1 font-label text-xs font-semibold text-on-primary-container'
              : 'rounded-full px-3 py-1 font-label text-xs text-on-surface-variant'
          }
          onClick={() => onChange(option)}
        >
          {option === 'demo' ? 'Demo' : 'Live'}
        </button>
      ))}
    </div>
  )
}
