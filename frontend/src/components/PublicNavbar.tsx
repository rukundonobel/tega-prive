import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Menu, X, ChevronDown, Car, ShieldCheck, LogOut, User as UserIcon,
  CheckCircle2, Bell, House, BriefcaseBusiness, MessageCircle,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { Button } from './ui'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { notificationsService } from '@/services/notifications.service'

const links = [
  { to: '/#how', label: 'How it works' },
  { to: '/#destinations', label: 'Destinations' },
  { to: '/#safety', label: 'Safety' },
  { to: '/#faq', label: 'FAQ' },
]
export function PublicNavbar() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, logout, hasRole } = useAuth()
  const navigate = useNavigate()

  const { data: unreadCount } = useQuery({
    queryKey: ['unread-count'],
    queryFn: notificationsService.unreadCount,
    enabled: !!user,
    refetchInterval: 60_000,
  })

  const closeMenus = () => {
    setOpen(false)
    setMenu(false)
    setProfileOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0b0d0f]/90 text-white backdrop-blur-xl">
      <nav className="container-page flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white/75 transition hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--ride-lime)] lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Logo onLight />
        </div>

        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="text-sm font-medium text-white/55 transition hover:text-white">
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <Link to="/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white/70 transition hover:bg-white/[0.06]">
              <Bell className="h-4 w-4" />
              {!!unreadCount && unreadCount > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[color:var(--ride-lime)] px-1 text-[9px] font-bold text-[#15180d]">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </Link>
          )}
          {user ? (
            <div className="relative">
              <button type="button" onClick={() => setMenu((value) => !value)} aria-label="Account menu" className="flex items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-3 text-sm text-white/75 transition hover:bg-white/[0.06]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[color:var(--ride-lime)] text-xs font-bold text-[#15180d]">{user.firstName.charAt(0)}</span>
                <span className="hidden sm:inline">{user.firstName}</span>
                <ChevronDown className="hidden h-4 w-4 sm:block" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#1b1f23] py-1 shadow-2xl" onMouseLeave={() => setMenu(false)}>
                  {hasRole('DRIVER') && <MenuLink to="/driver" onClick={closeMenus} icon={<Car className="h-4 w-4 text-[color:var(--ride-lime)]" />}>Driver dashboard</MenuLink>}
                  {(hasRole('ADMIN') || hasRole('SUPER_ADMIN')) && <MenuLink to="/admin" onClick={closeMenus} icon={<ShieldCheck className="h-4 w-4 text-[color:var(--ride-lime)]" />}>Admin dashboard</MenuLink>}
                  {!hasRole('DRIVER') && !hasRole('ADMIN') && !hasRole('SUPER_ADMIN') && <MenuLink to="/driver/profile" onClick={closeMenus} icon={<UserIcon className="h-4 w-4 text-[color:var(--ride-lime)]" />}>Become a driver</MenuLink>}
                  <MenuLink to="/bookings" onClick={closeMenus} icon={<CheckCircle2 className="h-4 w-4 text-[color:var(--ride-lime)]" />}>My bookings</MenuLink>
                  <button type="button" onClick={() => { closeMenus(); logout(); navigate('/') }} className="flex w-full items-center gap-2 border-t border-white/[0.08] px-4 py-3 text-left text-sm text-white/70 transition hover:bg-white/[0.05]">
                    <LogOut className="h-4 w-4 text-[color:var(--ride-lime)]" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login"><Button variant="ghost" size="sm" className="text-white/75 hover:bg-white/5 hover:text-white">Sign in</Button></Link>
              <Link to="/register"><Button size="sm" className="rounded-full">Get started</Button></Link>
            </div>
          )}
          {!user && <Link to="/login" aria-label="Sign in" className="grid h-11 w-11 place-items-center rounded-full bg-[color:var(--ride-lime)] text-sm font-bold text-[#15180d] lg:hidden">T</Link>}
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 top-16 z-50 lg:hidden">
          <button type="button" aria-label="Close navigation" onClick={closeMenus} className="absolute inset-0 bg-black/65 backdrop-blur-[2px]" />
          <aside className="ride-drawer-panel relative flex h-full w-[min(21rem,88vw)] flex-col border-r border-white/10 bg-[#101315] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Explore</span>
              <button type="button" onClick={closeMenus} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white/70 hover:bg-white/5"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-1">
              {links.map((link) => <Link key={link.to} to={link.to} onClick={closeMenus} className="flex min-h-12 items-center rounded-xl px-3 text-sm font-medium text-white/75 transition hover:bg-white/[0.05] hover:text-white">{link.label}</Link>)}
              {user && <Link to="/notifications" onClick={closeMenus} className="flex min-h-12 items-center rounded-xl px-3 text-sm font-medium text-white/75 transition hover:bg-white/[0.05]">Notifications{unreadCount ? ` (${unreadCount})` : ''}</Link>}
            </nav>
            <div className="mt-auto flex flex-col gap-2 border-t border-white/10 pt-5">
              {user ? (
                <Button size="md" className="min-h-12 w-full rounded-full" onClick={() => { closeMenus(); logout(); navigate('/') }}>Sign out</Button>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenus}><Button variant="outline" size="md" className="min-h-12 w-full rounded-full border-white/15 text-white hover:bg-white/5 hover:text-white">Sign in</Button></Link>
                  <Link to="/register" onClick={closeMenus}><Button size="md" className="min-h-12 w-full rounded-full">Get started</Button></Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      <nav aria-label="Mobile navigation" className="mobile-bottom-nav ride-flow-nav">
        <NavLink to="/" end aria-label="Home">
          <House className="h-5 w-5" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/bookings" aria-label="My Trips">
          <BriefcaseBusiness className="h-5 w-5" />
          <span>My Trips</span>
        </NavLink>
        <button type="button" disabled title="Chat is not available yet" aria-label="Chat">
          <MessageCircle className="h-5 w-5" />
          <span>Chat</span>
        </button>
        <button type="button" aria-label="Profile" aria-current={profileOpen ? 'page' : undefined} onClick={() => setProfileOpen((value) => !value)}>
          <UserIcon className="h-5 w-5" />
          <span>Profile</span>
        </button>
      </nav>

      {profileOpen && (
        <div className="fixed inset-x-3 z-[46] bottom-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom)+0.75rem)] rounded-3xl border border-white/10 bg-[#1b1f23] p-4 shadow-2xl sm:hidden">
          {user ? (
            <>
              <p className="font-semibold text-white">{user.firstName} {user.lastName}</p>
              <p className="mt-1 truncate text-xs text-white/45">{user.email}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/bookings" onClick={closeMenus} className="rounded-xl bg-white/[0.06] p-3 text-center text-xs text-white/75">My trips</Link>
                <Link to="/notifications" onClick={closeMenus} className="rounded-xl bg-white/[0.06] p-3 text-center text-xs text-white/75">Notifications</Link>
              </div>
              <button type="button" onClick={() => { closeMenus(); logout(); navigate('/') }} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/10 text-sm text-white/70"><LogOut className="h-4 w-4" />Sign out</button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" onClick={closeMenus} className="flex-1"><Button variant="outline" size="sm" className="min-h-11 w-full rounded-full border-white/15 text-white hover:bg-white/5 hover:text-white">Sign in</Button></Link>
              <Link to="/register" onClick={closeMenus} className="flex-1"><Button size="sm" className="min-h-11 w-full rounded-full">Create account</Button></Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

function MenuLink({ to, onClick, icon, children }: { to: string; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return <Link to={to} onClick={onClick} className="flex items-center gap-2 px-4 py-3 text-sm text-white/70 transition hover:bg-white/[0.05] hover:text-white">{icon}{children}</Link>
}
