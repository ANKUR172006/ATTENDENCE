import {
  CalendarCheck,
  GraduationCap,
  Home,
  Phone,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react'
import type { Student } from '@/types'
import { useStore } from '@/store/useStore'
import { feeStatusOf } from '@/store/useStore'
import {
  examScoresForStudent,
  findTeacher,
  studentAttendanceStats,
  studentFeeRecords,
} from '@/store/analytics'
import { Modal } from '@/components/ui/Modal'
import { Avatar, Badge, ProgressBar } from '@/components/ui/primitives'
import { recentWorkingDays, formatDate } from '@/utils/date'
import { formatINR, formatPercent } from '@/utils/format'

export function StudentProfileModal({
  student,
  onClose,
}: {
  student: Student | null
  onClose: () => void
}) {
  const classes = useStore((s) => s.classes)
  const teachers = useStore((s) => s.teachers)
  const attendance = useStore((s) => s.attendance)
  const fees = useStore((s) => s.fees)
  const exams = useStore((s) => s.exams)

  if (!student) return null

  const room = classes.find((c) => c.id === student.classId)
  const classTeacher = room ? findTeacher(teachers, room.classTeacherId) : undefined
  const days = recentWorkingDays(60)
  const stat = studentAttendanceStats(attendance, student.id, days)
  const feeRecords = studentFeeRecords(fees, student.id)
  const outstanding = feeRecords.reduce(
    (sum, f) => sum + Math.max(0, f.amountDue - f.amountPaid),
    0,
  )
  const scores = examScoresForStudent(exams, student.id)

  return (
    <Modal
      open={!!student}
      onClose={onClose}
      title="Student Profile"
      subtitle={student.admissionNo}
      size="lg"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-navy-800 to-royal-700 p-5 text-white">
          <Avatar name={student.name} size={62} />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-extrabold">{student.name}</p>
            <p className="text-sm text-navy-100">
              Class {student.classId.slice(0, -1)}-{student.classId.slice(-1)} · Roll No.{' '}
              {student.rollNo} · {student.gender}
            </p>
            {classTeacher && (
              <p className="mt-1 text-xs text-navy-200">
                Class Teacher: {classTeacher.name}
              </p>
            )}
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
            <p className="text-xl font-extrabold">{formatPercent(stat.percent, 0)}</p>
            <p className="text-[11px] uppercase tracking-wide text-navy-200">Attendance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoTile icon={User} label="Date of Birth" value={formatDate(student.dob)} />
          <InfoTile icon={Home} label="Blood Group" value={student.bloodGroup} />
          <InfoTile icon={CalendarCheck} label="Admitted On" value={formatDate(student.admissionDate)} />
          <InfoTile icon={User} label="Parent / Guardian" value={student.parentName} />
          <InfoTile icon={Phone} label="Parent Contact" value={student.parentPhone} />
          <InfoTile icon={Wallet} label="Outstanding Fees" value={formatINR(outstanding)} />
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <Home size={14} /> Residential Address
          </p>
          <p className="text-sm text-navy-800">{student.address}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <CalendarCheck size={14} /> Attendance Summary (last 60 working days)
            </p>
            <div className="space-y-2.5">
              <Row label="Present" value={`${stat.present} days`} tone="green" />
              <Row label="Absent" value={`${stat.absent} days`} tone="red" />
              <Row label="Late" value={`${stat.late} days`} tone="yellow" />
              <ProgressBar value={stat.percent} tone={stat.percent >= 90 ? 'green' : 'royal'} />
            </div>
          </div>

          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <TrendingUp size={14} /> Recent Test Scores
            </p>
            {scores.length === 0 ? (
              <p className="text-sm text-slate-400">No published results yet.</p>
            ) : (
              <ul className="space-y-2">
                {scores.slice(-4).reverse().map((s) => (
                  <li
                    key={s.exam.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{s.exam.subject}</p>
                      <p className="text-[11px] text-slate-500">{s.exam.name}</p>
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
          </div>
        </div>

        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            <Wallet size={14} /> Fee History
          </p>
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Month</th>
                  <th className="th">Due</th>
                  <th className="th">Paid</th>
                  <th className="th">Balance</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feeRecords.map((f) => (
                  <tr key={f.id}>
                    <td className="td font-semibold">{f.month}</td>
                    <td className="td">{formatINR(f.amountDue)}</td>
                    <td className="td text-emerald-600">{formatINR(f.amountPaid)}</td>
                    <td className="td text-red-600">
                      {formatINR(Math.max(0, f.amountDue - f.amountPaid))}
                    </td>
                    <td className="td">
                      <Badge
                        tone={
                          feeStatusOf(f) === 'paid'
                            ? 'green'
                            : feeStatusOf(f) === 'overdue'
                              ? 'red'
                              : 'yellow'
                        }
                      >
                        {feeStatusOf(f)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {room && (
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <GraduationCap size={13} /> Subjects: {room.subjects.join(', ')}
          </p>
        )}
      </div>
    </Modal>
  )
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3.5">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        <Icon size={12} /> {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-navy-900">{value}</p>
    </div>
  )
}

function Row({ label, value, tone }: { label: string; value: string; tone: string }) {
  const color =
    tone === 'green' ? 'text-emerald-600' : tone === 'red' ? 'text-red-600' : 'text-amber-600'
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  )
}
