import type { ReactNode } from 'react'
import { Button } from './Button'

export interface Column<T> {
  key: string
  header: string
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
}

export function DataTable<T>({
  columns,
  rows,
  getKey,
  emptyMessage = 'No records match your filters.',
}: {
  columns: Column<T>[]
  rows: T[]
  getKey: (row: T) => string
  emptyMessage?: string
}) {
  if (rows.length === 0) {
    return (
      <div className="glass-panel p-6 text-center text-sm text-text-muted">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="glass-panel max-w-full overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/8 bg-panel-raised/70 text-xs text-text-muted">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`label-micro px-4 py-3 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getKey(row)}
              className="border-b border-white/5 last:border-b-0 hover:bg-electric-blue/5"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 ${col.align === 'right' ? 'text-right tabular-figures' : ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number
  totalPages: number
  onPageChange: (nextPage: number) => void
}) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between gap-4 pt-2 text-xs text-text-muted">
      <span className="tabular-figures">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
