import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  CalendarCheck,
  CalendarX,
  Clock,
  GraduationCap,
  Megaphone,
  NotebookPen,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useCurrentUser, useLinkedStudent } from '@/hooks/useAuth'
import { useStore, feeStatusOf } from '@/store/useStore'
import {
  classLabelOf,
  examScoresForStudent,
  findTeacher,
  studentAttendanceStats,
  studentFeeRecords,
} from '@/store/analytics'
import {
  AttendanceAreaChart,
  SubjectBarChart,
} from '@/components/features/charts'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
  StatusPill,
} from '@/components/ui/primitives'
import {
  dateKey,
  formatDate,
  formatDateLong,
  monthKey,
  monthLabelLong,
  recentWorkingDays,
} from '@/utils/date'
import { formatINR, formatPercent, gradeFor } from '@/utils/format'

export default function ParentDashboard() {
  const user = useCurrentUser()
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const teachers = useStore((s) => s.teachers)
  const attendance = useStore((s) => s.attendance)
  const fees = useStore((s) => s.fees)
  const exams = useStore((s) => s.exams)
  const homework = useStore((s) => s.homework)
  const announcements = useStore((s) => s.announcements)
  const notifications = useStore((s) => s.notifications)

  const today = dateKey()
  const days = recentWorkingDays(60)

  const stat = useMemo(
    () => (student ? studentAttendanceStats(attendance, student.id, days) : null),
    [attendance, days, student],
  )
  const todayStatus = student ? attendance[today]?.[student.id] : undefined
  const scores = useMemo(
    () => (student ? examScoresForStudent(exams, student.id) : []),
    [exams, student],
  )
  const feeRecords = useMemo(
    () => (student ? studentFeeRecords(fees, student.id) : []),
    [fees, student],
  )
  const currentFee = feeRecords.find((f) => f.month === monthKey())
  const subjects = useMemo(() => {
    if (!student) return []
    const map = new Map<string, { total: number; count: number }>()
    scores.forEach((s) => {
      const cur = map.get(s.exam.subject) ?? { total: 0, count: 0 }
      cur.total += s.percent
      cur.count += 1
      map.set(s.exam.subject, cur)
    })
    return Array.from(map.entries()).map(([subject, v]) => ({
      subject,
      percent: Number((v.total / v.count).toFixed(1)),
    }))
  }, [scores, student])

  const trend = useMemo(
    () =>
      days.slice(-14).map((d) => ({
        label: d.slice(8) + '/' + d.slice(5, 7),
        percent: student && attendance[d]?.[student.id] ? 100 : student ? 0 : 0,
      })),
    [attendance, days, student],
  )

  const myNotifications = useMemo(
    () =>
      user
        ? notifications
            .filter((n) => n.userId === user.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)
        : [],
    [notifications, user],
  )

  if (!student) {
    return (
      <EmptyState
        title="No child linked to this account"
        message="Please contact the school office to link your child's record."
      />
    )
  }

  const room = classes.find((c) => c.id === student.classId)
  const classTeacher = findTeacher(teachers, room?.classTeacherId ?? '')
  const avg = scores.length
    ? scores.reduce((sum, s) => sum + s.percent, 0) / scores.length
    : 0

  const hwForClass = homework
    .filter((h) => h.classId === student.classId)
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))
    .slice(0, 4)

  const classAnnouncements = announcements
    .filter((a) => a.audience === 'all' || a.audience.includes(student.classId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name.split(' ')[0] ?? 'Parent'}`}
        subtitle="Your child's daily updates at Saraswati Public School"
      />

      {/* Child overview banner */}
      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-navy-800 to-royal-700 p-5 text-white shadow-card">
        <Avatar name={student.name} size={64} />
        <div className="min-w-[200px] flex-1">
          <p className="text-xl font-extrabold">{student.name}</p>
          <p className="text-sm text-navy-100">
            {classLabelOf(classes, student.classId)} · Roll No {student.rollNo}
          </p>
          <p className="mt-1 text-xs text-navy-200">
            Admission No {student.admissionNo} · Blood Group {student.bloodGroup}
          </p>
        </div>
        <div className="rounded-xl bg-white/10 px-4 py-3 text-sm backdrop-blur">
          <p className="text-[11px] uppercase tracking-wide text-navy-200">Class Teacher</p>
          <p className="font-semibold">{classTeacher?.name ?? 'Not assigned'}</p>
        </div>
      </div>

      {/* Today's attendance status */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          className={`card card-pad lg:col-span-2 ${
            todayStatus === 'absent'
              ? 'border-l-4 border-red-500'
              : todayStatus === 'late'
                ? 'border-l-4 border-amber-500'
                : todayStatus === 'present'
                  ? 'border-l-4 border-emerald-500'
                  : 'border-l-4 border-slate-300'
          }`}
        >
          <div className="flex items-start gap-4">
            <span
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${
                todayStatus === 'absent'
                  ? 'bg-red-500'
                  : todayStatus === 'late'
                    ? 'bg-amber-500'
                    : todayStatus === 'present'
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
              }`}
            >
              {todayStatus === 'absent' ? (
                <CalendarX size={22} />
              ) : todayStatus === 'late' ? (
                <Clock size={22} />
              ) : (
                <CalendarCheck size={22} />
              )}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Today&apos;s Attendance · {formatDateLong(today)}
              </p>
              {todayStatus ? (
                <>
                  <p className="mt-1 text-lg font-extrabold text-navy-900">
                    {todayStatus === 'present'
                      ? `${student.name} has been marked present today.`
                      : todayStatus === 'late'
                        ? `${student.name} arrived late today.`
                        : `${student.name} has been marked absent today.`}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {todayStatus === 'present'
                      ? 'Great job! Regular attendance builds strong results.'
                      : todayStatus === 'late'
                        ? 'Please ensure timely arrival to avoid missing lessons.'
                        : 'An in-app notification has been sent to your notification centre.'}
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1 text-lg font-extrabold text-navy-900">
                    Attendance not marked yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Your child&apos;s teacher will mark attendance during the first period.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="card card-pad">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            60-Day Attendance
          </p>
          <p className="mt-1 text-3xl font-extrabold text-navy-900">
            {stat ? formatPercent(stat.percent) : '0%'}
          </p>
          <ProgressBar
            value={stat?.percent ?? 0}
            tone={(stat?.percent ?? 0) >= 90 ? 'green' : (stat?.percent ?? 0) >= 75 ? 'royal' : 'red'}
            className="mt-3"
          />
          <div className="mt-3 flex gap-3 text-xs font-semibold">
            <span className="text-emerald-600">{stat?.present ?? 0} present</span>
            <span className="text-amber-600">{stat?.late ?? 0} late</span>
            <span className="text-red-600">{stat?.absent ?? 0} absent</span>
          </div>
        </div>
      </div>

      {/* Fee + academics snapshot */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="This Month Fee"
          value={currentFee ? formatINR(currentFee.amountDue) : '—'}
          icon={Wallet}
          tone={currentFee && feeStatusOf(currentFee) === 'paid' ? 'green' : 'yellow'}
          hint={
            currentFee
              ? `${feeStatusOf(currentFee) === 'paid' ? 'Paid' : 'Balance'} ${formatINR(
                  Math.max(0, currentFee.amountDue - currentFee.amountPaid),
                )}`
              : 'No record'
          }
        />
        <StatCard
          label="Tests Taken"
          value={scores.length}
          icon={GraduationCap}
          tone="royal"
        />
        <StatCard
          label="Average Score"
          value={formatPercent(avg, 0)}
          icon={TrendingUp}
          tone="teal"
          hint={scores.length ? `Grade ${gradeFor(avg)}` : 'No results yet'}
        />
        <StatCard
          label="Homework Assigned"
          value={hwForClass.length}
          icon={NotebookPen}
          tone="purple"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Attendance Trend"
          subtitle="Last 14 working days"
          icon={CalendarCheck}
          className="xl:col-span-2"
        >
          <AttendanceAreaChart data={trend} height={240} />
        </SectionCard>

        <SectionCard
          title="Monthly Fee Status"
          subtitle={monthLabelLong(monthKey())}
          icon={Wallet}
          actions={
            <Link to="/parent/fees" className="text-xs font-semibold text-royal-600 hover:text-royal-700">
              View all
            </Link>
          }
        >
          {currentFee ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Amount Due</span>
                <span className="font-semibold text-navy-900">{formatINR(currentFee.amountDue)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-slate-500">Amount Paid</span>
                <span className="font-semibold text-emerald-600">
                  {formatINR(currentFee.amountPaid)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-slate-500">Balance</span>
                <span className="font-semibold text-red-600">
                  {formatINR(Math.max(0, currentFee.amountDue - currentFee.amountPaid))}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-sm text-slate-500">Status</span>
                <StatusPill status={feeStatusOf(currentFee)} />
              </div>
              <p className="mt-2 text-xs text-slate-400">Due date {formatDate(currentFee.dueDate)}</p>
            </div>
          ) : (
            <EmptyState title="No fee record for this month" />
          )}
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Subject-wise Performance"
          subtitle="Average score across published tests"
          icon={TrendingUp}
        >
          {subjects.length === 0 ? (
            <EmptyState title="No published results yet" />
          ) : (
            <SubjectBarChart data={subjects} height={240} />
          )}
        </SectionCard>

        <SectionCard
          title="Recent Test Results"
          subtitle="Latest published marks"
          icon={GraduationCap}
          actions={
            <Link to="/parent/results" className="text-xs font-semibold text-royal-600 hover:text-royal-700">
              View all
            </Link>
          }
        >
          {scores.length === 0 ? (
            <EmptyState title="No test results published yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {scores
                .slice()
                .reverse()
                .slice(0, 5)
                .map((s) => (
                  <li key={s.exam.id} className="flex items-center gap-3 py-3 first:pt-0">
                    <Badge tone="royal">{s.exam.subject}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{s.exam.name}</p>
                      <p className="text-xs text-slate-500">{formatDateLong(s.exam.date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-navy-900">
                        {s.marks}/{s.maxMarks}
                      </p>
                      <Badge tone={s.percent >= 80 ? 'green' : s.percent >= 60 ? 'royal' : 'yellow'}>
                        {s.grade}
                      </Badge>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Daily Homework"
          subtitle={classLabelOf(classes, student.classId)}
          icon={NotebookPen}
          className="xl:col-span-2"
          actions={
            <Link to="/parent/homework" className="text-xs font-semibold text-royal-600 hover:text-royal-700">
              View all
            </Link>
          }
        >
          {hwForClass.length === 0 ? (
            <EmptyState title="No homework assigned" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {hwForClass.map((h) => {
                const overdue = h.submissionDate < today
                return (
                  <li key={h.id} className="flex items-start gap-3 py-3 first:pt-0">
                    <Badge tone="royal">{h.subject}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{h.title}</p>
                      <p className="line-clamp-1 text-xs text-slate-500">{h.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-semibold text-slate-600">
                        Due {formatDate(h.submissionDate)}
                      </p>
                      <Badge tone={overdue ? 'red' : 'green'}>
                        {overdue ? 'Past due' : 'Active'}
                      </Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Recent Notifications"
          subtitle="Attendance, fees, results & notices"
          icon={BookOpen}
          actions={
            <Link
              to="/parent/notifications"
              className="text-xs font-semibold text-royal-600 hover:text-royal-700"
            >
              View all
            </Link>
          }
        >
          {myNotifications.length === 0 ? (
            <EmptyState title="No notifications yet" />
          ) : (
            <ul className="space-y-3">
              {myNotifications.map((n) => (
                <li key={n.id} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="royal">{n.type}</Badge>
                    <span className="text-[11px] text-slate-400">{formatDateLong(n.date)}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-semibold text-navy-900">{n.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title="School Announcements"
          subtitle="Notices for your child's class"
          icon={Megaphone}
        >
          {classAnnouncements.length === 0 ? (
            <EmptyState title="No announcements yet" />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {classAnnouncements.map((a) => (
                <div key={a.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between">
                    <Badge
                      tone={
                        a.category === 'Urgent'
                          ? 'red'
                          : a.category === 'Exam'
                            ? 'royal'
                            : a.category === 'Holiday'
                              ? 'green'
                              : a.category === 'Event'
                                ? 'purple'
                                : 'slate'
                      }
                    >
                      {a.category}
                    </Badge>
                    <span className="text-[11px] text-slate-400">{formatDate(a.date)}</span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-navy-900">{a.title}</p>
                  <p className="mt-1 text-xs leading-snug text-slate-500">{a.body}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
