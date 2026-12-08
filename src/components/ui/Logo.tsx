export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img
        src="/gth-logo.png"
        alt="Global Trade Hyperliquid"
        className={compact ? 'h-8 w-auto' : 'h-10 w-auto'}
      />
      {compact ? null : (
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold tracking-tight text-text-primary">
            Global Trade Hyperliquid
          </span>
          <span className="label-micro text-brand-emerald">GTH</span>
        </span>
      )}
    </span>
  )
}
