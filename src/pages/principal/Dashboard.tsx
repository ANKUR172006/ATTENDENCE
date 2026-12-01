import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  BadgeIndianRupee,
  CalendarCheck,
  CalendarX,
  Clock,
  GraduationCap,
  Megaphone,
  TrendingUp,
  Users,
  Wallet,
  Award,
} from 'lucide-react'
import { useCurrentUser } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import {
  attendanceForDay,
  feeSummaryForMonth,
  rankStudents,
  trendByDay,
  trendByMonth,
} from '@/store/analytics'
import {
  AttendanceAreaChart,
  ClassAttendanceBar,
  FeeBarChart,
  PresentAbsentDonut,
} from '@/components/features/charts'
import {
  Avatar,
  Badge,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import {
  dateKey,
  formatDateFull,
  formatDateLong,
  greeting,
  lastMonths,
  monthLabel,
  monthKey,
  recentWorkingDays,
  MONTH_NAMES,
} from '@/utils/date'
import { formatINR, formatPercent } from '@/utils/format'

export default function PrincipalDashboard() {
  const user = useCurrentUser()
  const students = useStore((s) => s.students)
  const teachers = useStore((s) => s.teachers)
  const classes = useStore((s) => s.classes)
  const attendance = useStore((s) => s.attendance)
  const fees = useStore((s) => s.fees)
  const exams = useStore((s) => s.exams)
  const announcements = useStore((s) => s.announcements)

  const today = dateKey()
  const thisMonth = monthKey()
  const allIds = students.map((s) => s.id)

  const todayStat = attendanceForDay(attendance, today, allIds)
  const weekDays = recentWorkingDays(7)
  const weekData = trendByDay(attendance, weekDays, allIds)
  const months = lastMonths(4)
  const monthTrend = trendByMonth(attendance, months, allIds)
  const feeThisMonth = feeSummaryForMonth(fees, thisMonth)

  const classWise = classes.map((c) => {
    const ids = students.filter((s) => s.classId === c.id).map((s) => s.id)
    const stat = attendanceForDay(attendance, today, ids)
    return { label: `${c.standard}-${c.section}`, percent: Number(stat.percent.toFixed(1)) }
  })

  const feeChart = months.map((m) => {
    const summary = feeSummaryForMonth(fees, m)
    return {
      label: monthLabel(m),
      collected: summary.collected,
      pending: summary.pending,
    }
  })

  const absentToday = students.filter((s) => attendance[today]?.[s.id] === 'absent')
  const topStudents = rankStudents(students, exams).slice(0, 5)

  const prevMonth = months[months.length - 2]
  const prevFee = feeSummaryForMonth(fees, prevMonth)
  const feeTrendUp = feeThisMonth.collected >= prevFee.collected
  const weekAvg =
    weekData.reduce((sum, d) => sum + d.percent, 0) / (weekData.length || 1)

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${user?.name.split(' ')[0] ?? 'Principal'}`}
        subtitle={`School overview for ${formatDateFull(today)} · Session 2026-27`}
        actions={
          <>
            <Link to="/principal/reports" className="btn-ghost">
              <TrendingUp size={16} /> Reports
            </Link>
            <Link to="/principal/announcements" className="btn-primary">
              <Megaphone size={16} /> New Announcement
            </Link>
          </>
        }
      />

      {/* ---------------------------------------------------------- stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={students.length}
          icon={Users}
          tone="royal"
          hint={`${classes.length} class sections`}
        />
        <StatCard
          label="Total Teachers"
          value={teachers.length}
          icon={GraduationCap}
          tone="navy"
          hint="Across all subjects"
        />
        <StatCard
          label="Present Today"
          value={todayStat.present}
          icon={CalendarCheck}
          tone="green"
          hint={`${todayStat.late} late arrivals`}
        />
        <StatCard
          label="Absent Today"
          value={todayStat.absent}
          icon={CalendarX}
          tone="red"
          hint={`Out of ${todayStat.marked} marked`}
        />
        <StatCard
          label="Attendance %"
          value={formatPercent(todayStat.percent)}
          icon={TrendingUp}
          tone="teal"
          hint={`7-day average ${formatPercent(weekAvg, 0)}`}
        />
        <StatCard
          label="Fees Collected (Month)"
          value={formatINR(feeThisMonth.collected)}
          icon={BadgeIndianRupee}
          tone="green"
          hint={`${feeThisMonth.paidCount} of ${feeThisMonth.total} fully paid`}
          trend={{
            value: formatINR(Math.abs(feeThisMonth.collected - prevFee.collected)),
            up: feeTrendUp,
          }}
        />
        <StatCard
          label="Pending Fees"
          value={formatINR(feeThisMonth.pending)}
          icon={Wallet}
          tone="yellow"
          hint={`${feeThisMonth.pendingCount + feeThisMonth.partialCount + feeThisMonth.overdueCount} students pending`}
        />
        <StatCard
          label="Classes"
          value={classes.length}
          icon={Clock}
          tone="purple"
          hint={`Standards 6 to 10`}
        />
      </div>

      {/* ------------------------------------------------------- charts row 1 */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Weekly Attendance Trend"
          subtitle="Percentage of students present (last 7 working days)"
          icon={TrendingUp}
          className="xl:col-span-2"
          actions={<Badge tone="green">Avg {formatPercent(weekAvg, 0)}</Badge>}
        >
          <AttendanceAreaChart data={weekData} />
        </SectionCard>

        <SectionCard title="Today's Attendance" subtitle="Present vs absent breakdown" icon={CalendarCheck}>
          <PresentAbsentDonut
            present={todayStat.present}
            absent={todayStat.absent}
            late={todayStat.late}
          />
        </SectionCard>
      </div>

      {/* ------------------------------------------------------- charts row 2 */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Fee Collection"
          subtitle="Collected vs pending — last 4 months"
          icon={BadgeIndianRupee}
          className="xl:col-span-2"
        >
          <FeeBarChart data={feeChart} />
        </SectionCard>

        <SectionCard
          title="Monthly Attendance"
          subtitle="Average across recent months"
          icon={CalendarCheck}
        >
          <div className="space-y-4">
            {monthTrend.map((m) => (
              <div key={m.month}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy-800">{monthLabel(m.month)}</span>
                  <span className="font-bold text-navy-900">{formatPercent(m.percent)}</span>
                </div>
                <ProgressBar
                  value={m.percent}
                  tone={m.percent >= 90 ? 'green' : m.percent >= 80 ? 'royal' : 'yellow'}
                />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* ------------------------------------------------------- class + absent */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Class-wise Attendance"
          subtitle="Today, by class section"
          icon={GraduationCap}
          className="xl:col-span-2"
        >
          <ClassAttendanceBar data={classWise} />
        </SectionCard>

        <SectionCard
          title="Absent Today"
          subtitle={`${absentToday.length} student${absentToday.length === 1 ? '' : 's'} absent`}
          icon={AlertTriangle}
          actions={
            <Link to="/principal/attendance" className="text-xs font-semibold text-royal-600">
              View all
            </Link>
          }
        >
          {absentToday.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No absentees today. Full attendance!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {absentToday.slice(0, 7).map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <Avatar name={s.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      Class {s.classId.slice(0, -1)}-{s.classId.slice(-1)} · Roll {s.rollNo}
                    </p>
                  </div>
                  <Badge tone="red">Absent</Badge>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      {/* ----------------------------------------------------- top + notices */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Top Performers"
          subtitle="Based on monthly test averages"
          icon={Award}
          actions={
            <Link to="/principal/academics" className="text-xs font-semibold text-royal-600">
              Academics
            </Link>
          }
        >
          <ul className="space-y-3">
            {topStudents.map((r, i) => (
              <li key={r.student.id} className="flex items-center gap-3">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                    i === 0
                      ? 'bg-amber-100 text-amber-700'
                      : i === 1
                        ? 'bg-slate-200 text-slate-600'
                        : i === 2
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {i + 1}
                </span>
                <Avatar name={r.student.name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {r.student.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Class {r.student.classId.slice(0, -1)}-{r.student.classId.slice(-1)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-navy-900">{formatPercent(r.percent, 0)}</p>
                  <Badge tone={r.percent >= 80 ? 'green' : 'royal'}>{r.grade}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Recent Announcements"
          subtitle="Published notices"
          icon={Megaphone}
          className="xl:col-span-2"
          actions={
            <Link to="/principal/announcements" className="text-xs font-semibold text-royal-600">
              Manage
            </Link>
          }
        >
          <ul className="divide-y divide-slate-100">
            {announcements.slice(0, 5).map((a) => (
              <li key={a.id} className="flex items-start gap-3 py-3 first:pt-0">
                <span className="mt-0.5">
                  <Badge
                    tone={
                      a.category === 'Urgent'
                        ? 'red'
                        : a.category === 'Exam'
                          ? 'yellow'
                          : a.category === 'Event'
                            ? 'purple'
                            : 'royal'
                    }
                  >
                    {a.category}
                  </Badge>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">{a.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{a.body}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  {formatDateLong(a.date).slice(0, 6)}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Attendance data updates live as teachers submit from their dashboards ·{' '}
        {MONTH_NAMES[new Date().getMonth()]} {new Date().getFullYear()}
      </p>
    </div>
  )
}
