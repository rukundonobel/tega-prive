import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { PublicNavbar } from '@/components/PublicNavbar'
import { Footer } from '@/components/Footer'

// Smoothly scroll to the element matching the URL hash (e.g. /#safety).
function ScrollToHash() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [hash])
  return null
}

export default function PublicLayout() {
  const { pathname } = useLocation()
  const rideFlowScreen = pathname === '/' || pathname === '/search' || /^\/journeys\/[^/]+$/.test(pathname)

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <PublicNavbar />
      <main className={rideFlowScreen ? 'flex-1' : 'flex-1 pb-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom))] sm:pb-0'}>
        <Outlet />
      </main>
      {!rideFlowScreen && <Footer />}
      <ScrollToHash />
    </div>
  )
}
