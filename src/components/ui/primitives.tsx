import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import { avatarColor, initials } from '@/utils/format'

export type Tone =
  | 'navy'
  | 'royal'
  | 'green'
  | 'red'
  | 'yellow'
  | 'slate'
  | 'purple'
  | 'teal'

const TONE_BADGE: Record<Tone, string> = {
  navy: 'bg-navy-50 text-navy-700',
  royal: 'bg-royal-50 text-royal-700',
  green: 'bg-emerald-50 text-emerald-700',
  red: 'bg-red-50 text-red-700',
  yellow: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-600',
  purple: 'bg-violet-50 text-violet-700',
  teal: 'bg-teal-50 text-teal-700',
}

const TONE_ICON: Record<Tone, string> = {
  navy: 'bg-navy-800 text-white',
  royal: 'bg-royal-600 text-white',
  green: 'bg-emerald-500 text-white',
  red: 'bg-red-500 text-white',
  yellow: 'bg-amber-500 text-white',
  slate: 'bg-slate-500 text-white',
  purple: 'bg-violet-500 text-white',
  teal: 'bg-teal-500 text-white',
}

export function Badge({
  tone = 'slate',
  children,
  className = '',
}: {
  tone?: Tone
  children: ReactNode
  className?: string
}) {
  return <span className={`badge ${TONE_BADGE[tone]} ${className}`}>{children}</span>
}

export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  className = '',
  bodyClassName = '',
}: {
  title?: string
  subtitle?: string
  icon?: LucideIcon
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={`card animate-fade-in ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-royal-50 text-royal-600">
                <Icon size={18} />
              </span>
            )}
            <div>
              {title && <h2 className="text-[15px] font-bold text-navy-900">{title}</h2>}
              {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
    </section>
  )
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'royal',
  hint,
  trend,
}: {
  label: string
  value: ReactNode
  icon: LucideIcon
  tone?: Tone
  hint?: string
  trend?: { value: string; up: boolean }
}) {
  return (
    <div className="card card-pad animate-fade-in transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${TONE_ICON[tone]}`}>
          <Icon size={20} />
        </span>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-xs font-semibold">
          <span className={trend.up ? 'text-emerald-600' : 'text-red-600'}>
            {trend.up ? '▲' : '▼'} {trend.value}
          </span>
          <span className="text-slate-400">vs last month</span>
        </div>
      )}
    </div>
  )
}

export function Avatar({
  name,
  size = 40,
  className = '',
}: {
  name: string
  size?: number
  className?: string
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${className}`}
      style={{
        width: size,
        height: size,
        background: avatarColor(name),
        fontSize: size * 0.36,
      }}
      title={name}
    >
      {initials(name)}
    </span>
  )
}

export function ProgressBar({
  value,
  tone = 'royal',
  className = '',
}: {
  value: number
  tone?: Tone
  className?: string
}) {
  const colors: Record<Tone, string> = {
    navy: 'bg-navy-700',
    royal: 'bg-royal-600',
    green: 'bg-emerald-500',
    red: 'bg-red-500',
    yellow: 'bg-amber-500',
    slate: 'bg-slate-400',
    purple: 'bg-violet-500',
    teal: 'bg-teal-500',
  }
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div
        className={`h-full rounded-full ${colors[tone]} transition-all duration-500`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string
  message?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Inbox size={22} />
      </span>
      <div>
        <p className="text-sm font-semibold text-navy-800">{title}</p>
        {message && <p className="mt-1 text-xs text-slate-500">{message}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-navy-900 sm:text-2xl">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export const ATTENDANCE_TONE: Record<string, Tone> = {
  present: 'green',
  absent: 'red',
  late: 'yellow',
}

export const FEE_TONE: Record<string, Tone> = {
  paid: 'green',
  partial: 'yellow',
  pending: 'slate',
  overdue: 'red',
}

export function StatusPill({ status }: { status: string }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  const tone =
    ATTENDANCE_TONE[status] ?? FEE_TONE[status] ?? ('slate' as Tone)
  return <Badge tone={tone}>{label}</Badge>
}
