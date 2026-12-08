import type { AccountMode } from '../../types/domain'
import { classNames } from '../../utils/format'

export function AccountModeSwitch({
  mode,
  onChange,
}: {
  mode: AccountMode
  onChange: (mode: AccountMode) => void
}) {
  return (
    <div
      className="relative inline-flex rounded-full bg-surface-mid p-1"
      role="group"
      aria-label="Account mode"
    >
      <span
        aria-hidden="true"
        className={classNames(
          'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full transition-[transform,background-color] duration-200 ease-out',
          mode === 'demo'
            ? 'translate-x-0 bg-secondary/15'
            : 'translate-x-full bg-warning/15',
        )}
      />
      {(['demo', 'live'] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={mode === option}
          className={classNames(
            'gth-button relative z-10 min-w-16 rounded-full px-3 py-1 font-label text-xs',
            mode === option
              ? option === 'demo'
                ? 'font-semibold text-secondary'
                : 'font-semibold text-warning'
              : 'text-on-surface-variant',
          )}
          onClick={() => onChange(option)}
        >
          {option === 'demo' ? 'Demo' : 'Live'}
        </button>
      ))}
    </div>
  )
}
