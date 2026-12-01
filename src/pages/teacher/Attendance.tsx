import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Save,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react'
import type { AttendanceStatus } from '@/types'
import { useLinkedTeacher } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  SectionCard,
} from '@/components/ui/primitives'
import { dateKey, formatDateFull, isSunday } from '@/utils/date'

const OPTIONS: { value: AttendanceStatus; label: string; icon: typeof UserCheck }[] = [
  { value: 'present', label: 'Present', icon: UserCheck },
  { value: 'absent', label: 'Absent', icon: UserX },
  { value: 'late', label: 'Late', icon: Clock },
]

export default function TeacherAttendance() {
  const teacher = useLinkedTeacher()
  const classes = useStore((s) => s.classes)
  const students = useStore((s) => s.students)
  const attendance = useStore((s) => s.attendance)
  const saveAttendance = useStore((s) => s.saveAttendance)
  const toast = useToast()

  const myRooms = useMemo(
    () => classes.filter((c) => teacher?.classIds.includes(c.id)),
    [classes, teacher],
  )
  const standards = Array.from(new Set(myRooms.map((r) => r.standard))).sort()

  const [standard, setStandard] = useState<number | null>(null)
  const [section, setSection] = useState<string>('')
  const [date, setDate] = useState(dateKey())
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({})
  const [query, setQuery] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [lastSaved, setLastSaved] = useState<{ present: number; absent: number; late: number } | null>(null)

  const sectionsForStandard = useMemo(
    () => myRooms.filter((r) => r.standard === standard).map((r) => r.section).sort(),
    [myRooms, standard],
  )

  useEffect(() => {
    if (standard === null && standards.length) setStandard(standards[0])
  }, [standards, standard])

  useEffect(() => {
    if (sectionsForStandard.length && !sectionsForStandard.includes(section)) {
      setSection(sectionsForStandard[0])
    }
  }, [sectionsForStandard, section])

  const classId = standard !== null && section ? `${standard}${section}` : ''
  const roster = useMemo(
    () => students.filter((s) => s.classId === classId).sort((a, b) => Number(a.rollNo) - Number(b.rollNo)),
    [students, classId],
  )

  const alreadyMarked = !!classId && roster.some((s) => attendance[date]?.[s.id])

  // Load the existing attendance for the selected class/date (or default to present)
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {}
    roster.forEach((s) => {
      next[s.id] = attendance[date]?.[s.id] ?? 'present'
    })
    setMarks(next)
  }, [classId, date, roster, attendance])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return roster
    return roster.filter(
      (s) => s.name.toLowerCase().includes(q) || s.rollNo.includes(q),
    )
  }, [roster, query])

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0 }
    roster.forEach((s) => {
      const status = marks[s.id]
      if (status) c[status]++
    })
    return c
  }, [marks, roster])

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {}
    roster.forEach((s) => {
      next[s.id] = 'present'
    })
    setMarks(next)
    toast.push('All students marked present.', 'info')
  }

  const setStatus = (studentId: string, status: AttendanceStatus) =>
    setMarks((prev) => ({ ...prev, [studentId]: status }))

  const handleSubmit = () => {
    if (!classId || roster.length === 0) return
    const result = saveAttendance(date, marks)
    setLastSaved(result)
    setConfirmOpen(false)
    toast.push(
      `Attendance saved for Class ${standard}-${section}: ${result.present} present, ${result.absent} absent, ${result.late} late.`,
    )
  }

  if (!teacher) {
    return <EmptyState title="No teacher profile linked" />
  }

  return (
    <div>
      <PageHeader
        title="Mark Attendance"
        subtitle="Select your class and date, then mark each student"
        actions={
          <button
            onClick={() => setConfirmOpen(true)}
            className="btn-primary"
            disabled={roster.length === 0}
          >
            <Save size={16} /> Save Attendance
          </button>
        }
      />

      <div className="card card-pad mb-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Class</label>
            <select
              className="input"
              value={standard ?? ''}
              onChange={(e) => setStandard(Number(e.target.value))}
            >
              {standards.map((s) => (
                <option key={s} value={s}>
                  Class {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Section</label>
            <select className="input" value={section} onChange={(e) => setSection(e.target.value)}>
              {sectionsForStandard.map((s) => (
                <option key={s} value={s}>
                  Section {s}
                </option>
              ))}
            </select>
          </div>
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
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone={isSunday(new Date(date)) ? 'red' : 'royal'}>
            {formatDateFull(date)}
          </Badge>
          {isSunday(new Date(date)) && (
            <Badge tone="yellow">
              <AlertTriangle size={12} /> Sunday — school holiday
            </Badge>
          )}
          {alreadyMarked ? (
            <Badge tone="green">
              <CheckCheck size={12} /> Already submitted — editing will update records
            </Badge>
          ) : (
            <Badge tone="yellow">Not submitted yet</Badge>
          )}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-4">
        <SummaryTile label="Present" value={counts.present} tone="green" total={roster.length} />
        <SummaryTile label="Absent" value={counts.absent} tone="red" total={roster.length} />
        <SummaryTile label="Late" value={counts.late} tone="yellow" total={roster.length} />
      </div>

      <SectionCard
        title={`Attendance Sheet — Class ${standard}-${section}`}
        subtitle={`${roster.length} students · ${formatDateFull(date)}`}
        icon={ClipboardCheck}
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
            <button onClick={markAllPresent} className="btn-success px-3 py-2 text-xs">
              <CheckCheck size={15} /> Mark All Present
            </button>
          </div>
        }
      >
        {roster.length === 0 ? (
          <EmptyState title="No students in this class" />
        ) : (
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">#</th>
                  <th className="th">Student Name</th>
                  <th className="th">Roll</th>
                  <th className="th text-center">Present</th>
                  <th className="th text-center">Absent</th>
                  <th className="th text-center">Late</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s, i) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="td text-slate-400">{i + 1}</td>
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size={34} />
                        <div>
                          <p className="font-semibold text-navy-900">{s.name}</p>
                          <p className="text-[11px] text-slate-500">{s.parentPhone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td font-semibold">{s.rollNo}</td>
                    {OPTIONS.map((opt) => {
                      const active = marks[s.id] === opt.value
                      const activeColor =
                        opt.value === 'present'
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : opt.value === 'absent'
                            ? 'bg-red-500 text-white border-red-500'
                            : 'bg-amber-500 text-white border-amber-500'
                      return (
                        <td key={opt.value} className="td text-center">
                          <button
                            type="button"
                            onClick={() => setStatus(s.id, opt.value)}
                            className={`grid h-9 w-9 place-items-center rounded-lg border transition ${
                              active
                                ? activeColor
                                : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                            title={opt.label}
                          >
                            <opt.icon size={16} />
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            Marking a student absent or late automatically creates a notification for the
            parent's dashboard.
          </p>
          <button
            onClick={() => setConfirmOpen(true)}
            className="btn-primary"
            disabled={roster.length === 0}
          >
            <Save size={16} /> Save Attendance
          </button>
        </div>
      </SectionCard>

      {lastSaved && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-800">
          <CheckCircle2 size={18} />
          <span>
            Last submission recorded — {lastSaved.present} present, {lastSaved.absent} absent,{' '}
            {lastSaved.late} late. Parent dashboards updated.
          </span>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Attendance Submission"
        subtitle={`Class ${standard}-${section} · ${formatDateFull(date)}`}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </button>
            <button className="btn-success" onClick={handleSubmit}>
              <CheckCircle2 size={16} /> Confirm & Save
            </button>
          </>
        }
      >
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-2xl font-extrabold text-emerald-600">{counts.present}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Present</p>
          </div>
          <div className="rounded-xl bg-red-50 p-4">
            <p className="text-2xl font-extrabold text-red-600">{counts.absent}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Absent</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-4">
            <p className="text-2xl font-extrabold text-amber-600">{counts.late}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Late</p>
          </div>
        </div>
        <p className="mt-4 rounded-xl bg-royal-50 px-4 py-3 text-xs text-royal-700">
          {counts.absent + counts.late > 0
            ? `${counts.absent + counts.late} parent notification(s) will be generated for absent / late students.`
            : 'All students present — no absence notifications will be generated.'}
        </p>
      </Modal>
    </div>
  )
}

function SummaryTile({
  label,
  value,
  tone,
  total,
}: {
  label: string
  value: number
  tone: string
  total: number
}) {
  const styles: Record<string, string> = {
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    red: 'border-red-200 bg-red-50 text-red-700',
    yellow: 'border-amber-200 bg-amber-50 text-amber-700',
  }
  return (
    <div className={`rounded-2xl border p-4 ${styles[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">
        {value}
        <span className="ml-1 text-sm font-semibold opacity-60">/ {total}</span>
      </p>
    </div>
  )
}
