const feeds = [
  {
    symbol: 'GTHX',
    value: '+2.84%',
    tone: 'up',
    path: 'M0 86 C28 80 44 92 72 72 S112 76 136 48 S176 62 208 28',
  },
  {
    symbol: 'ZAR/USD',
    value: '-0.42%',
    tone: 'down',
    path: 'M0 38 C24 44 42 30 66 50 S108 38 136 70 S174 52 208 84',
  },
  {
    symbol: 'BTC/USD',
    value: '+1.26%',
    tone: 'up',
    path: 'M0 70 C26 56 48 66 70 42 S110 66 136 36 S178 52 208 20',
  },
  {
    symbol: 'GTH REIT',
    value: '-0.18%',
    tone: 'down',
    path: 'M0 42 C28 26 48 56 74 48 S112 54 136 68 S174 54 208 78',
  },
] as const

export function MarketFeedBackground({
  variant = 'hero',
}: {
  variant?: 'hero' | 'auth'
}) {
  return (
    <div
      className={`gth-market-feed gth-market-feed-${variant} pointer-events-none absolute inset-0 overflow-hidden`}
      aria-hidden="true"
    >
      <div className="gth-market-feed-grid absolute inset-0" />
      <div className="gth-market-feed-scan absolute inset-y-0 left-0 w-px bg-primary/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-surface-lowest/10 via-surface-lowest/35 to-surface-lowest/90" />
      <div className="pointer-events-none absolute inset-x-0 top-20 h-72 bg-gradient-to-b from-surface-lowest/75 via-surface-lowest/55 to-transparent" />
      <div className="gth-market-feed-panels absolute inset-x-0 top-40 mx-auto grid max-w-[1200px] grid-cols-1 gap-4 px-5 opacity-30 sm:grid-cols-2 md:top-52 md:grid-cols-4 md:px-10">
        {feeds.map((feed, index) => (
          <div
            key={feed.symbol}
            className="gth-market-feed-panel rounded-xl border border-white/8 bg-surface-low/45 p-3 backdrop-blur-sm"
            style={{ animationDelay: `${index * 900}ms` }}
          >
            <div className="flex items-center justify-between font-label text-[10px]">
              <span className="text-on-surface-variant">{feed.symbol}</span>
              <span
                className={
                  feed.tone === 'up' ? 'text-primary' : 'text-negative'
                }
              >
                {feed.value}
              </span>
            </div>
            <svg
              className="mt-2 h-14 w-full overflow-visible"
              viewBox="0 0 208 100"
              preserveAspectRatio="none"
            >
              <path
                d="M0 20H208 M0 50H208 M0 80H208"
                stroke="var(--color-outline-variant)"
                strokeDasharray="2 6"
                strokeOpacity=".5"
                fill="none"
              />
              <path
                className="gth-market-feed-line"
                d={feed.path}
                stroke={
                  feed.tone === 'up'
                    ? 'var(--color-primary)'
                    : 'var(--color-negative)'
                }
                fill="none"
                strokeWidth="2"
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="gth-market-feed-ribbon pointer-events-auto absolute bottom-24 left-0 flex min-w-max gap-10 font-label text-[10px] tracking-wider text-on-surface-variant/60 uppercase">
        <span>Market discovery</span>
        <span>Portfolio intelligence</span>
        <span>Global asset classes</span>
        <span>Demo environment</span>
        <span>Risk-aware investing</span>
        <span>Market discovery</span>
        <span>Portfolio intelligence</span>
        <span>Global asset classes</span>
      </div>
    </div>
  )
}
