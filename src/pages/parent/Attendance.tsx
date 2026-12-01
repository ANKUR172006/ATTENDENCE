import { useMemo, useState } from 'react'
import { CalendarCheck, CalendarX, Clock, Download } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { classLabelOf, studentAttendanceStats, trendByMonth } from '@/store/analytics'
import { AttendanceAreaChart, PresentAbsentDonut } from '@/components/features/charts'
import {
  ATTENDANCE_TONE,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { exportToCsv } from '@/utils/csv'
import {
  formatDateFull,
  lastMonths,
  monthLabel,
  recentWorkingDays,
} from '@/utils/date'
import { formatPercent } from '@/utils/format'

export default function ParentAttendance() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const attendance = useStore((s) => s.attendance)

  const [range, setRange] = useState(30)

  const days = useMemo(() => recentWorkingDays(range), [range])
  const months = useMemo(() => lastMonths(4), [])

  if (!student) return <EmptyState title="No child linked to this account" />

  const stat = studentAttendanceStats(attendance, student.id, days)
  const monthTrend = trendByMonth(attendance, months, [student.id])

  const rows = useMemo(
    () =>
      days
        .slice()
        .reverse()
        .map((d): { date: string; status: string } => ({
          date: d,
          status: attendance[d]?.[student.id] ?? 'not-marked',
        })),
    [attendance, days, student.id],
  )

  function handleExport() {
    exportToCsv(
      `${student!.name}-attendance.csv`,
      rows.map((r) => ({
        Date: r.date,
        Status: r.status,
      })),
    )
  }

  return (
    <div>
      <PageHeader
        title="Attendance History"
        subtitle={`${student.name} · ${classLabelOf(classes, student.classId)}`}
        actions={
          <>
            <select
              className="input max-w-[160px]"
              value={range}
              onChange={(e) => setRange(Number(e.target.value))}
            >
              <option value={30}>Last 30 days</option>
              <option value={60}>Last 60 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <button className="btn btn-ghost" onClick={handleExport}>
              <Download size={16} /> Export CSV
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Attendance"
          value={formatPercent(stat.percent)}
          icon={CalendarCheck}
          tone={stat.percent >= 90 ? 'green' : stat.percent >= 75 ? 'royal' : 'red'}
          hint={`Out of ${stat.marked} marked days`}
        />
        <StatCard label="Present" value={stat.present} icon={CalendarCheck} tone="green" />
        <StatCard label="Late" value={stat.late} icon={Clock} tone="yellow" />
        <StatCard label="Absent" value={stat.absent} icon={CalendarX} tone="red" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Daily Attendance Trend"
          subtitle={`Last ${days.length} working days`}
          icon={CalendarCheck}
          className="xl:col-span-2"
        >
          <AttendanceAreaChart
            data={days.map((d) => ({
              label: d.slice(8) + '/' + d.slice(5, 7),
              percent: attendance[d]?.[student.id] ? 100 : 0,
            }))}
            height={240}
            color="#10b981"
          />
        </SectionCard>

        <SectionCard title="Attendance Split" subtitle="Present · Late · Absent" icon={CalendarCheck}>
          <PresentAbsentDonut present={stat.present} absent={stat.absent} late={stat.late} />
          <ProgressBar
            value={stat.percent}
            tone={stat.percent >= 90 ? 'green' : stat.percent >= 75 ? 'royal' : 'red'}
            className="mt-4"
          />
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Monthly Summary"
          subtitle="Average attendance per month"
          icon={CalendarCheck}
        >
          <ul className="space-y-3">
            {monthTrend.map((m) => (
              <li key={m.month} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-sm font-medium text-navy-800">
                  {monthLabel(m.month)}
                </span>
                <ProgressBar
                  value={m.percent}
                  tone={m.percent >= 90 ? 'green' : m.percent >= 75 ? 'royal' : 'red'}
                />
                <span className="w-14 shrink-0 text-right text-xs font-semibold text-slate-500">
                  {formatPercent(m.percent, 0)}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Day-wise Register"
          subtitle={`${rows.length} records`}
          icon={CalendarCheck}
          className="xl:col-span-2"
        >
          <div className="table-wrap max-h-[420px] overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0 bg-slate-50">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.date} className="hover:bg-slate-50/70">
                    <td className="td">{formatDateFull(r.date)}</td>
                    <td className="td">
                      {r.status === 'not-marked' ? (
                        <Badge tone="slate">Not marked</Badge>
                      ) : (
                        <Badge tone={ATTENDANCE_TONE[r.status]}>
                          {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
