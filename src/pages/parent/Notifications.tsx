import { useMemo, useState } from 'react'
import {
  BellRing,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Info,
  NotebookPen,
  Wallet,
} from 'lucide-react'
import { useCurrentUser } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { Badge, EmptyState, PageHeader, SectionCard } from '@/components/ui/primitives'
import { formatDateLong } from '@/utils/date'
import type { AppNotification, NotificationType } from '@/types'

const TYPE_META: Record<
  NotificationType,
  { icon: typeof BellRing; tone: 'royal' | 'yellow' | 'green' | 'navy'; label: string }
> = {
  attendance: { icon: CalendarCheck, tone: 'royal', label: 'Attendance' },
  fee: { icon: Wallet, tone: 'yellow', label: 'Fee' },
  homework: { icon: NotebookPen, tone: 'green', label: 'Homework' },
  result: { icon: GraduationCap, tone: 'navy', label: 'Result' },
  announcement: { icon: BookOpen, tone: 'royal', label: 'Notice' },
}

const FILTERS: { key: NotificationType | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'fee', label: 'Fee' },
  { key: 'homework', label: 'Homework' },
  { key: 'result', label: 'Results' },
  { key: 'announcement', label: 'Notices' },
]

export default function ParentNotifications() {
  const user = useCurrentUser()
  const notifications = useStore((s) => s.notifications)
  const markRead = useStore((s) => s.markNotificationRead)
  const markAllRead = useStore((s) => s.markAllNotificationsRead)

  const [filter, setFilter] = useState<NotificationType | 'all'>('all')

  const mine = useMemo<AppNotification[]>(
    () =>
      user
        ? notifications
            .filter((n) => n.userId === user.id)
            .filter((n) => filter === 'all' || n.type === filter)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [notifications, user, filter],
  )

  const unread = useMemo(
    () => (user ? notifications.filter((n) => n.userId === user.id && !n.read).length : 0),
    [notifications, user],
  )

  return (
    <div>
      <PageHeader
        title="Notification Centre"
        subtitle="Daily attendance, fee reminders, homework, results and school notices"
        actions={
          unread > 0 && user ? (
            <button className="btn btn-ghost" onClick={() => markAllRead(user.id)}>
              Mark all as read
            </button>
          ) : undefined
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f.key
                ? 'bg-navy-800 text-white'
                : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="In-App Notifications"
          subtitle={`${mine.length} message${mine.length === 1 ? '' : 's'} · ${unread} unread`}
          icon={BellRing}
          className="xl:col-span-2"
        >
          {mine.length === 0 ? (
            <EmptyState title="No notifications" message="You're all caught up." />
          ) : (
            <ul className="space-y-3">
              {mine.map((n) => {
                const meta = TYPE_META[n.type]
                const Icon = meta.icon
                return (
                  <li
                    key={n.id}
                    className={`flex gap-3 rounded-2xl border p-4 transition ${
                      n.read ? 'border-slate-100' : 'border-royal-100 bg-royal-50/40'
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        meta.tone === 'royal'
                          ? 'bg-royal-100 text-royal-600'
                          : meta.tone === 'yellow'
                            ? 'bg-amber-100 text-amber-600'
                            : meta.tone === 'green'
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'bg-navy-100 text-navy-700'
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-red-500" />}
                        <span className="ml-auto text-[11px] text-slate-400">
                          {formatDateLong(n.date)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-navy-900">{n.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-slate-500">{n.message}</p>
                      {!n.read && (
                        <button
                          onClick={() => markRead(n.id)}
                          className="mt-2 text-xs font-semibold text-royal-600 hover:text-royal-700"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Delivery Log" subtitle="Simulated dispatch history" icon={Info}>
            <ul className="space-y-3 text-sm">
              {mine.slice(0, 6).map((n) => (
                <li key={n.id} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-xs font-semibold text-navy-800">{n.title}</p>
                    <p className="text-[11px] text-slate-400">
                      In-app · {formatDateLong(n.date)}
                    </p>
                  </div>
                </li>
              ))}
              {mine.length === 0 && <p className="text-xs text-slate-400">No messages dispatched.</p>}
            </ul>
          </SectionCard>

          <div className="card card-pad border-amber-200 bg-amber-50/60">
            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600">
                <Info size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-amber-900">Demo notification system</p>
                <p className="mt-1 text-xs leading-snug text-amber-800">
                  All updates are delivered instantly inside this portal. No real SMS, WhatsApp or
                  email messages are sent in this demo build — the platform is ready to connect
                  those channels for the live school.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
