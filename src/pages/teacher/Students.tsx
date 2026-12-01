import { useMemo, useState } from 'react'
import { Eye, Search, Users } from 'lucide-react'
import type { Student } from '@/types'
import { useLinkedTeacher } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { StudentProfileModal } from '@/components/features/StudentProfileModal'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
} from '@/components/ui/primitives'
import { studentAttendanceStats, studentAveragePercent } from '@/store/analytics'
import { recentWorkingDays } from '@/utils/date'
import { formatPercent } from '@/utils/format'

export default function TeacherStudents() {
  const teacher = useLinkedTeacher()
  const classes = useStore((s) => s.classes)
  const students = useStore((s) => s.students)
  const attendance = useStore((s) => s.attendance)
  const exams = useStore((s) => s.exams)

  const [classFilter, setClassFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [profile, setProfile] = useState<Student | null>(null)

  const myRooms = useMemo(
    () => classes.filter((c) => teacher?.classIds.includes(c.id)),
    [classes, teacher],
  )
  const days = recentWorkingDays(60)

  const roster = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students
      .filter((s) => teacher?.classIds.includes(s.classId))
      .filter((s) => classFilter === 'all' || s.classId === classFilter)
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.rollNo.includes(q))
  }, [students, teacher, classFilter, query])

  if (!teacher) return <EmptyState title="No teacher profile linked" />

  return (
    <div>
      <PageHeader
        title="My Students"
        subtitle={`${students.filter((s) => teacher.classIds.includes(s.classId)).length} students across ${myRooms.length} class sections`}
      />

      <SectionCard
        title="Class Register"
        icon={Users}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input w-48 py-2 pl-9"
                placeholder="Search student…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="input w-40 py-2"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="all">All My Classes</option>
              {myRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Class {r.standard}-{r.section}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {roster.length === 0 ? (
          <EmptyState title="No students found" />
        ) : (
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Student</th>
                  <th className="th">Class</th>
                  <th className="th">Roll</th>
                  <th className="th">Parent</th>
                  <th className="th w-40">Attendance</th>
                  <th className="th">Test Avg</th>
                  <th className="th text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roster.map((s) => {
                  const stat = studentAttendanceStats(attendance, s.id, days)
                  const avg = studentAveragePercent(exams, s.id)
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} size={34} />
                          <span className="font-semibold text-navy-900">{s.name}</span>
                        </div>
                      </td>
                      <td className="td">
                        {s.classId.slice(0, -1)}-{s.classId.slice(-1)}
                      </td>
                      <td className="td font-semibold">{s.rollNo}</td>
                      <td className="td text-slate-500">
                        {s.parentName}
                        <br />
                        <span className="text-xs">{s.parentPhone}</span>
                      </td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <ProgressBar
                            value={stat.percent}
                            tone={stat.percent >= 90 ? 'green' : stat.percent >= 75 ? 'royal' : 'yellow'}
                          />
                          <span className="w-10 shrink-0 text-right text-xs font-bold text-navy-800">
                            {formatPercent(stat.percent, 0)}
                          </span>
                        </div>
                      </td>
                      <td className="td">
                        {avg ? (
                          <Badge tone={avg >= 80 ? 'green' : avg >= 60 ? 'royal' : 'yellow'}>
                            {formatPercent(avg, 0)}
                          </Badge>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="td text-right">
                        <button
                          onClick={() => setProfile(s)}
                          className="btn-ghost px-3 py-1.5 text-xs"
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <StudentProfileModal student={profile} onClose={() => setProfile(null)} />
    </div>
  )
}
