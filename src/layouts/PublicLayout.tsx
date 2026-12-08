import { Outlet } from 'react-router-dom'
import { PublicFooter } from '../components/public/PublicFooter'
import { PublicHeader } from '../components/public/PublicHeader'

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <PublicHeader />
      <main className="gth-page-enter w-full flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
