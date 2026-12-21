import type { ReactNode } from 'react'

export function ContainerScroll({
  titleComponent,
  children,
}: {
  titleComponent: ReactNode
  children: ReactNode
}) {
  return (
    <div className="relative px-2 md:px-10">
      <div className="flex items-center justify-center py-6 md:py-10">
        <div className="w-full">
          <div className="mx-auto max-w-5xl text-center">{titleComponent}</div>
          <div className="gth-scroll-card relative mx-auto mt-4 w-full max-w-5xl rounded-[30px] border-2 border-white/20 bg-[#222222]/90 p-2 shadow-2xl md:mt-8 md:p-5">
            <div className="h-full w-full overflow-hidden rounded-2xl bg-surface-lowest p-3 md:rounded-2xl md:p-5">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
