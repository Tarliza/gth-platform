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
          <div className="gth-scroll-card relative mx-auto mt-4 w-full max-w-5xl md:mt-8">
            <div className="h-full w-full overflow-hidden p-0 md:p-0">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
