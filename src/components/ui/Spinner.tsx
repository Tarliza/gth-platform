export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      className="flex min-h-40 items-center justify-center gap-3 text-on-surface-variant"
      role="status"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      <span className="font-label text-sm">{label}</span>
    </div>
  )
}
