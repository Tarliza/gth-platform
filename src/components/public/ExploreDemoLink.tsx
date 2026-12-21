import { Link } from 'react-router-dom'
import { routes } from '../../config/routes'
import { classNames } from '../../utils/format'

export function ExploreDemoLink({ className }: { className?: string }) {
  return (
    <Link
      to={routes.login}
      state={{ from: routes.demo.root }}
      className={classNames(
        'gth-button inline-flex w-fit items-center justify-center rounded-md border border-brand-violet/45 bg-panel-raised px-4 py-2 text-center font-label text-sm font-semibold text-text-primary hover:bg-surface-high',
        className,
      )}
    >
      Explore Demo
    </Link>
  )
}
