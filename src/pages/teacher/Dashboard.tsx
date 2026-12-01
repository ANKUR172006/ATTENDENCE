import { Link } from 'react-router-dom'
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  NotebookPen,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import { useLinkedTeacher, useCurrentUser } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { attendanceForDay, studentAveragePercent } from '@/store/analytics'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { dateKey, formatDateLong, greeting, recentWorkingDays } from '@/utils/date'
import { formatPercent } from '@/utils/format'

export default function TeacherDashboard() {
  const user = useCurrentUser()
  const teacher = useLinkedTeacher()
  const classes = useStore((s) => s.classes)
  const students = useStore((s) => s.students)
  const attendance = useStore((s) => s.attendance)
  const homework = useStore((s) => s.homework)
  const exams = useStore((s) => s.exams)

  const today = dateKey()

  if (!teacher) {
    return <EmptyState title="No teacher profile linked" message="Please contact the administrator." />
  }

  const rooms = classes.filter((c) => teacher.classIds.includes(c.id))
  const myStudents = students.filter((s) => teacher.classIds.includes(s.classId))
  const myIds = myStudents.map((s) => s.id)

  const markedToday = myIds.filter((id) => attendance[today]?.[id]).length
  const myHomework = homework.filter((h) => h.teacherId === teacher.id)
  const myExams = exams.filter((e) => e.teacherId === teacher.id)
  const unpublished = myExams.filter((e) => !e.published)

  const weekDays = recentWorkingDays(7)

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${user?.name.split(' ')[0] ?? 'Teacher'}`}
        subtitle={`${teacher.designation} · ${teacher.subjects.join(', ')} · ${formatDateLong(today)}`}
        actions={
          <Link to="/teacher/attendance" className="btn-primary">
            <UserCheck size={16} /> Mark Attendance
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="My Classes"
          value={rooms.length}
          icon={BookOpen}
          tone="royal"
          hint={rooms.map((r) => `${r.standard}-${r.section}`).join(', ')}
        />
        <StatCard
          label="My Students"
          value={myStudents.length}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Marked Today"
          value={`${markedToday}/${myIds.length}`}
          icon={CalendarCheck}
          tone={markedToday === myIds.length ? 'green' : 'yellow'}
          hint={markedToday < myIds.length ? 'Pending classes remain' : 'All classes done'}
        />
        <StatCard
          label="Homework Assigned"
          value={myHomework.length}
          icon={NotebookPen}
          tone="teal"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="My Classes"
          subtitle={`Attendance status for ${formatDateLong(today)}`}
          icon={BookOpen}
          className="xl:col-span-2"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {rooms.map((room) => {
              const ids = students.filter((s) => s.classId === room.id).map((s) => s.id)
              const stat = attendanceForDay(attendance, today, ids)
              const marked = ids.filter((id) => attendance[today]?.[id]).length
              return (
                <div key={room.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-navy-900">
                        Class {room.standard}-{room.section}
                      </p>
                      <p className="text-xs text-slate-500">{ids.length} students</p>
                    </div>
                    <Badge tone={marked === ids.length ? 'green' : 'yellow'}>
                      {marked === ids.length ? 'Marked' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <ProgressBar value={stat.percent} tone={stat.percent >= 90 ? 'green' : 'royal'} />
                    <span className="w-12 shrink-0 text-right text-xs font-bold text-navy-800">
                      {formatPercent(stat.percent, 0)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      <span className="font-semibold text-emerald-600">{stat.present}</span> present ·{' '}
                      <span className="font-semibold text-red-600">{stat.absent}</span> absent
                    </span>
                    <Link
                      to="/teacher/attendance"
                      className="font-semibold text-royal-600 hover:text-royal-700"
                    >
                      Manage →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Weekly Attendance"
          subtitle="My students, last 7 working days"
          icon={TrendingUp}
        >
          <div className="space-y-3">
            {weekDays.map((day) => {
              const stat = attendanceForDay(attendance, day, myIds)
              return (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 text-xs font-semibold text-slate-500">
                    {day.slice(8)}/{day.slice(5, 7)}
                  </span>
                  <ProgressBar value={stat.percent} tone={stat.percent >= 90 ? 'green' : 'royal'} />
                  <span className="w-10 shrink-0 text-right text-xs font-bold text-navy-800">
                    {formatPercent(stat.percent, 0)}
                  </span>
                </div>
              )
            })}
          </div>
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Recent Homework"
          subtitle="Assigned by you"
          icon={NotebookPen}
          actions={
            <Link to="/teacher/homework" className="text-xs font-semibold text-royal-600">
              Assign new
            </Link>
          }
        >
          {myHomework.length === 0 ? (
            <EmptyState title="No homework assigned yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {myHomework.slice(0, 6).map((h) => (
                <li key={h.id} className="flex items-start gap-3 py-3 first:pt-0">
                  <Badge tone="royal">{h.subject}</Badge>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{h.title}</p>
                    <p className="text-xs text-slate-500">
                      Class {h.classId.slice(0, -1)}-{h.classId.slice(-1)} · Due{' '}
                      {formatDateLong(h.submissionDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Tests & Marks"
          subtitle="Monthly tests you created"
          icon={ClipboardList}
          actions={
            <Link to="/teacher/exams" className="text-xs font-semibold text-royal-600">
              Enter marks
            </Link>
          }
        >
          {unpublished.length > 0 && (
            <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-700">
              {unpublished.length} test(s) pending result publication.
            </p>
          )}
          <ul className="divide-y divide-slate-100">
            {myExams.slice(0, 6).map((e) => (
              <li key={e.id} className="flex items-center gap-3 py-3 first:pt-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {e.subject} · {e.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Class {e.classId.slice(0, -1)}-{e.classId.slice(-1)} · Max {e.maxMarks}
                  </p>
                </div>
                <Badge tone={e.published ? 'green' : 'yellow'}>
                  {e.published ? 'Published' : 'Draft'}
                </Badge>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard title="My Students" subtitle="Quick class average overview" icon={Users}>
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Student</th>
                  <th className="th">Class</th>
                  <th className="th">Today</th>
                  <th className="th">Test Average</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myStudents.slice(0, 10).map((s) => {
                  const avg = studentAveragePercent(exams, s.id)
                  const status = attendance[today]?.[s.id]
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="td">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={s.name} size={30} />
                          <span className="font-semibold text-navy-900">{s.name}</span>
                        </div>
                      </td>
                      <td className="td">
                        {s.classId.slice(0, -1)}-{s.classId.slice(-1)}
                      </td>
                      <td className="td">
                        <Badge tone={status === 'present' ? 'green' : status === 'absent' ? 'red' : status === 'late' ? 'yellow' : 'slate'}>
                          {status ?? 'not marked'}
                        </Badge>
                      </td>
                      <td className="td font-semibold">{avg ? formatPercent(avg, 0) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
