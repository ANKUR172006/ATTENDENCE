import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  CalendarX,
  Clock,
  Download,
  Filter,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import { attendanceForDay, trendByDay } from '@/store/analytics'
import {
  AttendanceAreaChart,
  ClassAttendanceBar,
  PresentAbsentDonut,
} from '@/components/features/charts'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { dateKey, formatDateFull, recentWorkingDays } from '@/utils/date'
import { formatPercent } from '@/utils/format'
import { exportToCsv } from '@/utils/csv'

export default function PrincipalAttendance() {
  const students = useStore((s) => s.students)
  const classes = useStore((s) => s.classes)
  const attendance = useStore((s) => s.attendance)
  const teachers = useStore((s) => s.teachers)

  const [date, setDate] = useState(dateKey())
  const [standard, setStandard] = useState('all')
  const [section, setSection] = useState('all')

  const standards = Array.from(new Set(classes.map((c) => c.standard))).sort()

  const filtered = useMemo(
    () =>
      students.filter((s) => {
        const std = s.classId.slice(0, -1)
        const sec = s.classId.slice(-1)
        if (standard !== 'all' && std !== standard) return false
        if (section !== 'all' && sec !== section) return false
        return true
      }),
    [students, standard, section],
  )

  const ids = filtered.map((s) => s.id)
  const stat = attendanceForDay(attendance, date, ids)
  const week = trendByDay(attendance, recentWorkingDays(7), ids)

  const classWise = classes
    .filter((c) => standard === 'all' || String(c.standard) === standard)
    .filter((c) => section === 'all' || c.section === section)
    .map((c) => {
      const cids = students.filter((s) => s.classId === c.id).map((s) => s.id)
      const cstat = attendanceForDay(attendance, date, cids)
      const teacher = teachers.find((t) => t.id === c.classTeacherId)
      return { room: c, stat: cstat, teacher }
    })

  const absent = filtered.filter((s) => attendance[date]?.[s.id] === 'absent')
  const late = filtered.filter((s) => attendance[date]?.[s.id] === 'late')
  const unmarked = filtered.filter((s) => !attendance[date]?.[s.id])

  const handleExport = () => {
    exportToCsv(
      `attendance-${date}`,
      filtered.map((s) => ({
        'Student Name': s.name,
        'Class': `${s.classId.slice(0, -1)}-${s.classId.slice(-1)}`,
        'Roll No': s.rollNo,
        'Date': date,
        'Status': (attendance[date]?.[s.id] ?? 'not-marked').toUpperCase(),
        'Parent Contact': s.parentPhone,
      })),
    )
  }

  return (
    <div>
      <PageHeader
        title="Attendance Overview"
        subtitle={`School-wide attendance for ${formatDateFull(date)}`}
        actions={
          <button onClick={handleExport} className="btn-ghost">
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="card card-pad mb-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900">
          <Filter size={16} className="text-royal-600" /> Filters
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={date}
              max={dateKey()}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Class</label>
            <select
              className="input"
              value={standard}
              onChange={(e) => setStandard(e.target.value)}
            >
              <option value="all">All Classes</option>
              {standards.map((s) => (
                <option key={s} value={String(s)}>
                  Class {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Section</label>
            <select
              className="input"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            >
              <option value="all">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Present" value={stat.present} icon={CalendarCheck} tone="green" />
        <StatCard label="Absent" value={stat.absent} icon={CalendarX} tone="red" />
        <StatCard label="Late Arrivals" value={stat.late} icon={Clock} tone="yellow" />
        <StatCard
          label="Attendance %"
          value={formatPercent(stat.percent)}
          icon={TrendingUp}
          tone="royal"
          hint={`${stat.marked} of ${filtered.length} marked`}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Attendance Trend"
          subtitle="Filtered students — last 7 working days"
          icon={TrendingUp}
          className="xl:col-span-2"
        >
          <AttendanceAreaChart data={week} />
        </SectionCard>
        <SectionCard title="Breakdown" subtitle="Present / late / absent" icon={Users}>
          <PresentAbsentDonut present={stat.present} absent={stat.absent} late={stat.late} />
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Class-wise Attendance"
          subtitle={formatDateFull(date)}
          icon={CalendarCheck}
          className="xl:col-span-2"
        >
          <ClassAttendanceBar
            data={classWise.map((c) => ({
              label: `${c.room.standard}-${c.room.section}`,
              percent: Number(c.stat.percent.toFixed(1)),
            }))}
          />
        </SectionCard>

        <SectionCard
          title="Absent & Late Students"
          subtitle={`${absent.length} absent · ${late.length} late`}
          icon={CalendarX}
        >
          {absent.length + late.length === 0 ? (
            <EmptyState
              title="Perfect attendance"
              message="No students were absent or late for this selection."
            />
          ) : (
            <ul className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {[...absent, ...late].map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <Avatar name={s.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {s.classId.slice(0, -1)}-{s.classId.slice(-1)} · {s.parentPhone}
                    </p>
                  </div>
                  <Badge tone={attendance[date]?.[s.id] === 'absent' ? 'red' : 'yellow'}>
                    {attendance[date]?.[s.id]}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title="Class Summary"
          subtitle="Detailed breakdown per class section"
          icon={Users}
        >
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Class</th>
                  <th className="th">Class Teacher</th>
                  <th className="th">Students</th>
                  <th className="th">Present</th>
                  <th className="th">Absent</th>
                  <th className="th">Late</th>
                  <th className="th w-44">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classWise.map(({ room, stat: s, teacher }) => (
                  <tr key={room.id} className="hover:bg-slate-50/70">
                    <td className="td font-semibold">
                      Class {room.standard}-{room.section}
                    </td>
                    <td className="td text-slate-500">{teacher?.name ?? '—'}</td>
                    <td className="td">{s.marked}</td>
                    <td className="td font-semibold text-emerald-600">{s.present}</td>
                    <td className="td font-semibold text-red-600">{s.absent}</td>
                    <td className="td font-semibold text-amber-600">{s.late}</td>
                    <td className="td">
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={s.percent}
                          tone={s.percent >= 90 ? 'green' : s.percent >= 75 ? 'royal' : 'yellow'}
                        />
                        <span className="w-12 shrink-0 text-right text-xs font-bold text-navy-800">
                          {formatPercent(s.percent, 0)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {unmarked.length > 0 && (
            <p className="mt-3 text-xs text-amber-600">
              Note: {unmarked.length} student record(s) not yet marked for this date.
            </p>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
