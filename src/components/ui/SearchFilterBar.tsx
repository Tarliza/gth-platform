import { Search } from 'lucide-react'
import { classNames } from '../../utils/format'

export function SearchFilterBar({
  query,
  onQueryChange,
  placeholder = 'Search…',
  categories,
  activeCategory,
  onCategoryChange,
}: {
  query: string
  onQueryChange: (value: string) => void
  placeholder?: string
  categories?: readonly string[]
  activeCategory?: string
  onCategoryChange?: (category: string) => void
}) {
  return (
    <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <label className="relative flex w-full max-w-md items-center">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 text-text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-h-10 w-full rounded-md border border-white/12 bg-panel py-2 pr-3 pl-9 text-sm text-on-surface outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
        />
      </label>
      {categories && categories.length > 0 && onCategoryChange ? (
        <div
          className="flex max-w-full flex-wrap gap-2"
          role="group"
          aria-label="Category filter"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => onCategoryChange(cat)}
                className={classNames(
                  'min-h-9 rounded-full px-3 py-1.5 font-label text-xs font-medium transition',
                  active
                    ? 'bg-primary-container font-semibold text-on-primary-container'
                    : 'border border-white/10 bg-panel-raised text-on-surface-variant hover:text-on-surface',
                )}
              >
                {cat}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
