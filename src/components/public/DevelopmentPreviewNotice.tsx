export function DevelopmentPreviewNotice() {
  return (
    <aside
      aria-label="Development preview notice"
      className="border-b border-primary/20 bg-surface-low px-page py-2 md:px-page-desktop"
    >
      <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs leading-5 sm:text-sm">
        <span className="label-micro font-bold text-primary">
          Development Preview
        </span>
        <span className="text-on-surface-variant">
          This platform is under development. Account registration, live
          trading, and financial transactions are unavailable.
        </span>
      </p>
    </aside>
  )
}
