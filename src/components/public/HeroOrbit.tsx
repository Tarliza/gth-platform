import { Globe2, ShieldCheck, Sparkles } from 'lucide-react'

export function HeroOrbit() {
  return (
    <div
      className="gth-orbit-scene relative mx-auto h-64 w-full max-w-[520px] sm:h-80"
      aria-label="Illustration of connected global markets"
      role="img"
    >
      <div className="absolute inset-0 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm" />
      <div className="gth-orbit-core absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/50 bg-primary-container/80 text-on-primary">
        <Globe2 size={34} strokeWidth={1.5} />
      </div>
      {[0, 1, 2].map((ring) => (
        <div
          key={ring}
          className={`gth-orbit-ring gth-orbit-ring-${ring + 1} absolute left-1/2 top-1/2 h-48 w-72 -translate-x-1/2 -translate-y-1/2 rounded-[50%]`}
        />
      ))}
      <div className="gth-orbit-node absolute left-[13%] top-[23%] flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-surface-high text-primary">
        <Sparkles size={15} />
      </div>
      <div className="gth-orbit-node absolute right-[12%] top-[28%] flex h-9 w-9 items-center justify-center rounded-full border border-secondary/30 bg-surface-high text-secondary [animation-delay:900ms]">
        <ShieldCheck size={15} />
      </div>
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-surface-low/85 px-3 py-1.5 text-[11px] text-on-surface-variant backdrop-blur-md">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
        Connected market intelligence
      </div>
    </div>
  )
}
