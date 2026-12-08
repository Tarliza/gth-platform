import { classNames } from '../../utils/format'

export interface TabItem {
  id: string
  label: string
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  label = 'Sections',
}: {
  tabs: TabItem[]
  activeTab: string
  onChange: (id: string) => void
  label?: string
}) {
  return (
    <div
      className="flex gap-1 overflow-x-auto border-b border-white/10"
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => {
        const selected = tab.id === activeTab
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={classNames(
              'min-h-10 whitespace-nowrap border-b-2 px-4 py-2 font-label text-sm font-medium transition-colors duration-200 ease-out',
              selected
                ? 'border-primary-container text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
