import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  RotateCcw,
  X,
} from 'lucide-react'
import { NAVIGATION, ROLE_LABEL } from './navigation'
import { useCurrentUser, useUnreadCount } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { SCHOOL } from '@/data/school'
import { Avatar, Badge } from '@/components/ui/primitives'
import { formatDateLong } from '@/utils/date'
import type { AppNotification, NotificationType } from '@/types'

const TYPE_TONE: Record<NotificationType, 'green' | 'red' | 'yellow' | 'royal' | 'navy'> = {
  attendance: 'royal',
  fee: 'yellow',
  homework: 'green',
  result: 'navy',
  announcement: 'royal',
}

function SchoolMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-royal-500 to-navy-800 text-white shadow-sm">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
          <path d="M12 3 21 7l-9 4-9-4z" fill="currentColor" opacity="0.95" />
          <path d="M6 10v5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5l-6 2.5z" fill="#fff" />
        </svg>
      </span>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-extrabold text-white">{SCHOOL.name}</p>
          <p className="text-[11px] text-navy-200">
            {SCHOOL.village}, Haryana · Session {SCHOOL.session}
          </p>
        </div>
      )}
    </div>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const user = useCurrentUser()
  const logout = useStore((s) => s.logout)
  const resetDemoData = useStore((s) => s.resetDemoData)
  const navigate = useNavigate()
  if (!user) return null
  const groups = NAVIGATION[user.role]

  return (
    <div className="flex h-full flex-col bg-navy-900 text-navy-100">
      <div className="px-5 py-5">
        <SchoolMark />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-navy-400">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-royal-600 text-white shadow-sm'
                        : 'text-navy-200 hover:bg-navy-800 hover:text-white'
                    }`
                  }
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-navy-800 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-navy-800/70 px-3 py-2.5">
          <Avatar name={user.name} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-[11px] text-navy-300">{ROLE_LABEL[user.role]}</p>
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy-800 px-3 py-2 text-xs font-semibold text-navy-100 transition hover:bg-red-500/90 hover:text-white"
          >
            <LogOut size={14} /> Logout
          </button>
          <button
            title="Reset demo data"
            onClick={() => {
              if (window.confirm('Reset all demo data back to the original sample dataset?')) {
                resetDemoData()
                navigate('/login')
              }
            }}
            className="grid h-9 w-9 place-items-center rounded-xl bg-navy-800 text-navy-100 transition hover:bg-navy-700"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function NotificationBell() {
  const user = useCurrentUser()
  const notifications = useStore((s) => s.notifications)
  const markAllRead = useStore((s) => s.markAllNotificationsRead)
  const markRead = useStore((s) => s.markNotificationRead)
  const unread = useUnreadCount()
  const [open, setOpen] = useState(false)

  const mine = useMemo<AppNotification[]>(
    () =>
      user
        ? notifications
            .filter((n) => n.userId === user.id)
            .slice()
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 30)
        : [],
    [notifications, user],
  )

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-navy-700 transition hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-30 w-[min(92vw,380px)] animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-bold text-navy-900">Notifications</p>
              {unread > 0 && user && (
                <button
                  onClick={() => markAllRead(user.id)}
                  className="text-xs font-semibold text-royal-600 hover:text-royal-700"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {mine.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-slate-400">
                  No notifications yet
                </p>
              )}
              {mine.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 ${
                    n.read ? '' : 'bg-royal-50/60'
                  }`}
                >
                  <span className="mt-1">
                    <Badge tone={TYPE_TONE[n.type]}>{n.type}</Badge>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-navy-900">
                      {n.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                      {n.message}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-400">
                      {formatDateLong(n.date)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const user = useCurrentUser()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const logout = useStore((s) => s.logout)
  const navigate = useNavigate()

  const pageTitle = useMemo(() => {
    if (!user) return ''
    const group = NAVIGATION[user.role]
    for (const g of group) {
      const found = g.items.find((i) =>
        i.end ? location.pathname === i.to : location.pathname.startsWith(i.to),
      )
      if (found) return found.label
    }
    return 'Dashboard'
  }, [location.pathname, user])

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-navy-700 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {user ? ROLE_LABEL[user.role] : ''}
          </p>
          <h1 className="text-base font-bold text-navy-900">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 md:block">
          {formatDateLong(new Date())}
        </span>
        <NotificationBell />
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:bg-slate-50"
          >
            {user && <Avatar name={user.name} size={30} />}
            <span className="hidden max-w-[120px] truncate text-sm font-semibold text-navy-800 sm:block">
              {user?.name}
            </span>
            <ChevronDown size={15} className="text-slate-400" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-12 z-30 w-56 animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-lift">
                <div className="px-4 py-2">
                  <p className="truncate text-sm font-semibold text-navy-900">{user?.name}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="my-1 h-px bg-slate-100" />
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    logout()
                    navigate('/login')
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed h-screen w-64">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 animate-slide-in">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute -right-12 top-4 grid h-10 w-10 place-items-center rounded-xl bg-white/90 text-navy-800"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-slate-200 px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
          {SCHOOL.name} · {SCHOOL.address} · Demo build — all data is simulated
        </footer>
      </div>
    </div>
  )
}

export { SchoolMark }
