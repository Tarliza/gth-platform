import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export interface MenuItem {
  label: string
  onSelect: () => void
}

export function DropdownMenu({
  label,
  items,
}: {
  label: string
  items: MenuItem[]
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-9 items-center gap-2 rounded-md border border-white/10 bg-panel-raised px-3 py-1.5 font-label text-xs font-medium text-on-surface hover:border-primary/40"
      >
        {label}
        <ChevronDown size={14} />
      </button>
      {open ? (
        <div
          role="menu"
          className="glass-panel absolute right-0 z-30 mt-2 min-w-44 border border-white/12 bg-panel p-1 shadow-float"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                item.onSelect()
                setOpen(false)
              }}
              className="block w-full rounded px-3 py-2 text-left text-xs text-on-surface hover:bg-panel-hover"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
