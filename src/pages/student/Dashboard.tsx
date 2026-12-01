import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  CalendarCheck,
  CalendarX,
  Clock,
  GraduationCap,
  NotebookPen,
  TrendingUp,
} from 'lucide-react'
import { useCurrentUser, useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import {
  classLabelOf,
  examScoresForStudent,
  findTeacher,
  studentAttendanceStats,
  subjectPerformance,
} from '@/store/analytics'
import { AttendanceAreaChart, SubjectBarChart } from '@/components/features/charts'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { dateKey, formatDate, formatDateLong, recentWorkingDays } from '@/utils/date'
import { formatPercent, gradeFor } from '@/utils/format'

export default function StudentDashboard() {
  const user = useCurrentUser()
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const teachers = useStore((s) => s.teachers)
  const attendance = useStore((s) => s.attendance)
  const exams = useStore((s) => s.exams)
  const homework = useStore((s) => s.homework)
  const announcements = useStore((s) => s.announcements)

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
  const subjects = useMemo(
    () => (student ? subjectPerformance(exams, student.id) : []),
    [exams, student],
  )

  if (!student) {
    return <EmptyState title="No student profile linked to this account" />
  }

  const room = classes.find((c) => c.id === student.classId)
  const classTeacher = findTeacher(teachers, room?.classTeacherId ?? '')
  const avg = scores.length
    ? scores.reduce((sum, s) => sum + s.percent, 0) / scores.length
    : 0

  const hw = homework
    .filter((h) => h.classId === student.classId)
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))
    .slice(0, 4)

  const notices = announcements
    .filter((a) => a.audience === 'all' || a.audience.includes(student.classId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  return (
    <div>
      <PageHeader
        title={`Hi, ${user?.name.split(' ')[0] ?? 'Student'}!`}
        subtitle="Your attendance, homework, results and school notices"
      />

      {/* Profile banner */}
      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-navy-800 to-royal-700 p-5 text-white shadow-card">
        <Avatar name={student.name} size={64} />
        <div className="min-w-[200px] flex-1">
          <p className="text-xl font-extrabold">{student.name}</p>
          <p className="text-sm text-navy-100">
            {classLabelOf(classes, student.classId)} · Roll No {student.rollNo}
          </p>
          <p className="mt-1 text-xs text-navy-200">
            Admission No {student.admissionNo} · Session {room ? '2026-27' : ''}
          </p>
        </div>
        <div className="rounded-xl bg-white/10 px-4 py-3 text-sm backdrop-blur">
          <p className="text-[11px] uppercase tracking-wide text-navy-200">Class Teacher</p>
          <p className="font-semibold">{classTeacher?.name ?? 'Not assigned'}</p>
        </div>
      </div>

      {/* Today's attendance */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          className={`card card-pad lg:col-span-2 border-l-4 ${
            todayStatus === 'absent'
              ? 'border-red-500'
              : todayStatus === 'late'
                ? 'border-amber-500'
                : todayStatus === 'present'
                  ? 'border-emerald-500'
                  : 'border-slate-300'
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
              <p className="mt-1 text-lg font-extrabold text-navy-900">
                {todayStatus === 'present'
                  ? 'You are marked present today.'
                  : todayStatus === 'late'
                    ? 'You arrived late today.'
                    : todayStatus === 'absent'
                      ? 'You are marked absent today.'
                      : 'Attendance not marked yet.'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {todayStatus === 'present'
                  ? 'Keep it up — regular attendance leads to better results!'
                  : todayStatus === 'late'
                    ? 'Try to reach school before the first period.'
                    : todayStatus === 'absent'
                      ? 'Speak to your class teacher if this is incorrect.'
                      : 'Your teacher will mark attendance during the first period.'}
              </p>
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Average Score"
          value={formatPercent(avg, 0)}
          icon={TrendingUp}
          tone={avg >= 80 ? 'green' : avg >= 60 ? 'royal' : 'yellow'}
          hint={scores.length ? `Grade ${gradeFor(avg)}` : 'No results yet'}
        />
        <StatCard label="Tests Taken" value={scores.length} icon={GraduationCap} tone="royal" />
        <StatCard label="Homework" value={hw.length} icon={NotebookPen} tone="purple" />
        <StatCard label="Subjects" value={subjects.length} icon={BookOpen} tone="teal" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Attendance Trend"
          subtitle="Last 14 working days"
          icon={CalendarCheck}
          className="xl:col-span-2"
        >
          <AttendanceAreaChart
            data={days.slice(-14).map((d) => ({
              label: d.slice(8) + '/' + d.slice(5, 7),
              percent: attendance[d]?.[student.id] ? 100 : 0,
            }))}
            height={240}
            color="#10b981"
          />
        </SectionCard>

        <SectionCard
          title="Subject Performance"
          subtitle="Average across published tests"
          icon={TrendingUp}
        >
          {subjects.length === 0 ? (
            <EmptyState title="No results yet" />
          ) : (
            <SubjectBarChart
              data={subjects.map((s) => ({ subject: s.subject, percent: s.percent }))}
              height={240}
            />
          )}
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Today's Homework"
          subtitle={classLabelOf(classes, student.classId)}
          icon={NotebookPen}
          actions={
            <Link to="/student/homework" className="text-xs font-semibold text-royal-600 hover:text-royal-700">
              View all
            </Link>
          }
        >
          {hw.length === 0 ? (
            <EmptyState title="No homework assigned" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {hw.map((h) => (
                <li key={h.id} className="flex items-start gap-3 py-3 first:pt-0">
                  <Badge tone="royal">{h.subject}</Badge>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{h.title}</p>
                    <p className="line-clamp-1 text-xs text-slate-500">{h.description}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-slate-500">
                    Due {formatDate(h.submissionDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Recent Results"
          subtitle="Latest test marks"
          icon={GraduationCap}
          actions={
            <Link to="/student/results" className="text-xs font-semibold text-royal-600 hover:text-royal-700">
              View all
            </Link>
          }
        >
          {scores.length === 0 ? (
            <EmptyState title="No results published yet" />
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

      <div className="mt-5">
        <SectionCard
          title="School Announcements"
          subtitle="Notices for you and your class"
          icon={BookOpen}
        >
          {notices.length === 0 ? (
            <EmptyState title="No announcements yet" />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {notices.map((a) => (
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
