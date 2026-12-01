import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  CalendarDays,
  Download,
  FileSpreadsheet,
  GraduationCap,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useStore, feeStatusOf } from '@/store/useStore'
import {
  attendanceForDay,
  examScoresForStudent,
  studentAttendanceStats,
  summarizeFees,
} from '@/store/analytics'
import { PageHeader, SectionCard } from '@/components/ui/primitives'
import {
  dateKey,
  lastMonths,
  monthLabelLong,
  recentWorkingDays,
} from '@/utils/date'
import { formatPercent } from '@/utils/format'
import { exportToCsv } from '@/utils/csv'
import type { CsvRow } from '@/utils/csv'

type ReportKey =
  | 'daily-attendance'
  | 'monthly-attendance'
  | 'class-attendance'
  | 'student-attendance'
  | 'fee-collection'
  | 'pending-fees'
  | 'examination'
  | 'performance'

interface Column {
  key: string
  label: string
}

const REPORTS: {
  key: ReportKey
  title: string
  description: string
  icon: typeof Users
}[] = [
  { key: 'daily-attendance', title: 'Daily Attendance Report', description: 'Day-wise status of every student', icon: CalendarCheck },
  { key: 'monthly-attendance', title: 'Monthly Attendance Report', description: 'Consolidated attendance for the month', icon: CalendarDays },
  { key: 'class-attendance', title: 'Class-wise Attendance', description: 'Attendance percentage per class section', icon: GraduationCap },
  { key: 'student-attendance', title: 'Student-wise Attendance', description: 'Individual 60-day attendance summary', icon: Users },
  { key: 'fee-collection', title: 'Monthly Fee Collection', description: 'Collection status for a month', icon: Wallet },
  { key: 'pending-fees', title: 'Pending Fee Report', description: 'Outstanding dues across the school', icon: Wallet },
  { key: 'examination', title: 'Monthly Examination Report', description: 'Test-wise averages and toppers', icon: FileSpreadsheet },
  { key: 'performance', title: 'Student Performance Report', description: 'Academic averages and grades', icon: TrendingUp },
]

export default function PrincipalReports() {
  const students = useStore((s) => s.students)
  const classes = useStore((s) => s.classes)
  const attendance = useStore((s) => s.attendance)
  const fees = useStore((s) => s.fees)
  const exams = useStore((s) => s.exams)

  const [active, setActive] = useState<ReportKey>('daily-attendance')
  const [date, setDate] = useState(dateKey())
  const [month, setMonth] = useState(lastMonths(4).slice(-1)[0])
  const [classFilter, setClassFilter] = useState('all')

  const months = lastMonths(4).reverse()

  const scoped = useMemo(
    () => students.filter((s) => classFilter === 'all' || s.classId === classFilter),
    [students, classFilter],
  )

  const label = (classId: string) =>
    `${classId.slice(0, -1)}-${classId.slice(-1)}`

  const { title, description, icon, columns, rows } = useMemo((): {
    title: string
    description: string
    icon: typeof Users
    columns: Column[]
    rows: CsvRow[]
  } => {
    const meta = REPORTS.find((r) => r.key === active)!
    const base = { title: meta.title, description: meta.description, icon: meta.icon }

    if (active === 'daily-attendance') {
      return {
        ...base,
        columns: [
          { key: 'Student', label: 'Student' },
          { key: 'Class', label: 'Class' },
          { key: 'Roll No', label: 'Roll No' },
          { key: 'Status', label: 'Status' },
          { key: 'Parent Contact', label: 'Parent Contact' },
        ],
        rows: scoped.map((s) => ({
          Student: s.name,
          Class: label(s.classId),
          'Roll No': s.rollNo,
          Status: (attendance[date]?.[s.id] ?? 'not marked').toUpperCase(),
          'Parent Contact': s.parentPhone,
        })),
      }
    }

    if (active === 'monthly-attendance') {
      const days = Object.keys(attendance).filter((d) => d.startsWith(month))
      return {
        ...base,
        columns: [
          { key: 'Student', label: 'Student' },
          { key: 'Class', label: 'Class' },
          { key: 'Working Days', label: 'Working Days' },
          { key: 'Present', label: 'Present' },
          { key: 'Absent', label: 'Absent' },
          { key: 'Late', label: 'Late' },
          { key: 'Attendance %', label: 'Attendance %' },
        ],
        rows: scoped.map((s) => {
          const stat = studentAttendanceStats(attendance, s.id, days)
          return {
            Student: s.name,
            Class: label(s.classId),
            'Working Days': stat.marked,
            Present: stat.present,
            Absent: stat.absent,
            Late: stat.late,
            'Attendance %': Number(stat.percent.toFixed(1)),
          }
        }),
      }
    }

    if (active === 'class-attendance') {
      return {
        ...base,
        columns: [
          { key: 'Class', label: 'Class' },
          { key: 'Students', label: 'Students' },
          { key: 'Present', label: 'Present' },
          { key: 'Absent', label: 'Absent' },
          { key: 'Late', label: 'Late' },
          { key: 'Attendance %', label: 'Attendance %' },
        ],
        rows: classes
          .filter((c) => classFilter === 'all' || c.id === classFilter)
          .map((c) => {
            const ids = students.filter((s) => s.classId === c.id).map((s) => s.id)
            const stat = attendanceForDay(attendance, date, ids)
            return {
              Class: label(c.id),
              Students: stat.marked,
              Present: stat.present,
              Absent: stat.absent,
              Late: stat.late,
              'Attendance %': Number(stat.percent.toFixed(1)),
            }
          }),
      }
    }

    if (active === 'student-attendance') {
      const days = recentWorkingDays(60)
      return {
        ...base,
        columns: [
          { key: 'Student', label: 'Student' },
          { key: 'Class', label: 'Class' },
          { key: 'Roll No', label: 'Roll No' },
          { key: 'Present', label: 'Present' },
          { key: 'Absent', label: 'Absent' },
          { key: 'Late', label: 'Late' },
          { key: 'Attendance %', label: 'Attendance %' },
        ],
        rows: scoped.map((s) => {
          const stat = studentAttendanceStats(attendance, s.id, days)
          return {
            Student: s.name,
            Class: label(s.classId),
            'Roll No': s.rollNo,
            Present: stat.present,
            Absent: stat.absent,
            Late: stat.late,
            'Attendance %': Number(stat.percent.toFixed(1)),
          }
        }),
      }
    }

    if (active === 'fee-collection') {
      return {
        ...base,
        columns: [
          { key: 'Student', label: 'Student' },
          { key: 'Class', label: 'Class' },
          { key: 'Month', label: 'Month' },
          { key: 'Amount Due', label: 'Amount Due' },
          { key: 'Amount Paid', label: 'Amount Paid' },
          { key: 'Balance', label: 'Balance' },
          { key: 'Status', label: 'Status' },
        ],
        rows: fees
          .filter((f) => f.month === month)
          .map((f) => ({ f, s: students.find((st) => st.id === f.studentId) }))
          .filter((r) => r.s && (classFilter === 'all' || r.s.classId === classFilter))
          .map(({ f, s }) => ({
            Student: s!.name,
            Class: label(s!.classId),
            Month: f.month,
            'Amount Due': f.amountDue,
            'Amount Paid': f.amountPaid,
            Balance: Math.max(0, f.amountDue - f.amountPaid),
            Status: feeStatusOf(f),
          })),
      }
    }

    if (active === 'pending-fees') {
      return {
        ...base,
        columns: [
          { key: 'Student', label: 'Student' },
          { key: 'Class', label: 'Class' },
          { key: 'Parent', label: 'Parent' },
          { key: 'Contact', label: 'Contact' },
          { key: 'Month', label: 'Month' },
          { key: 'Balance', label: 'Balance' },
          { key: 'Status', label: 'Status' },
        ],
        rows: fees
          .filter((f) => f.amountPaid < f.amountDue)
          .map((f) => ({ f, s: students.find((st) => st.id === f.studentId) }))
          .filter((r) => r.s && (classFilter === 'all' || r.s.classId === classFilter))
          .map(({ f, s }) => ({
            Student: s!.name,
            Class: label(s!.classId),
            Parent: s!.parentName,
            Contact: s!.parentPhone,
            Month: f.month,
            Balance: Math.max(0, f.amountDue - f.amountPaid),
            Status: feeStatusOf(f),
          })),
      }
    }

    if (active === 'examination') {
      const published = exams.filter((e) => e.published)
      return {
        ...base,
        columns: [
          { key: 'Exam', label: 'Test' },
          { key: 'Class', label: 'Class' },
          { key: 'Subject', label: 'Subject' },
          { key: 'Date', label: 'Date' },
          { key: 'Max', label: 'Max' },
          { key: 'Average', label: 'Average' },
          { key: 'Highest', label: 'Highest' },
        ],
        rows: published
          .filter((e) => classFilter === 'all' || e.classId === classFilter)
          .map((e) => {
            const percents = e.marks.map((m) => (m.marks / e.maxMarks) * 100)
            const avg = percents.length
              ? percents.reduce((a, b) => a + b, 0) / percents.length
              : 0
            return {
              Exam: e.name,
              Class: label(e.classId),
              Subject: e.subject,
              Date: e.date,
              Max: e.maxMarks,
              Average: Number(avg.toFixed(1)),
              Highest: percents.length ? Math.max(...percents).toFixed(0) : 0,
            }
          }),
      }
    }

    // performance
    const published = exams.filter((e) => e.published)
    return {
      ...base,
      columns: [
        { key: 'Student', label: 'Student' },
        { key: 'Class', label: 'Class' },
        { key: 'Tests', label: 'Tests' },
        { key: 'Average %', label: 'Average %' },
        { key: 'Grade', label: 'Grade' },
      ],
      rows: scoped
        .map((s) => {
          const scores = examScoresForStudent(published, s.id)
          const avg = scores.length
            ? scores.reduce((sum, x) => sum + x.percent, 0) / scores.length
            : 0
          return {
            Student: s.name,
            Class: label(s.classId),
            Tests: scores.length,
            'Average %': Number(avg.toFixed(1)),
            Grade: scores.length ? scores[scores.length - 1].grade : '—',
          }
        })
        .sort((a, b) => Number(b['Average %']) - Number(a['Average %'])),
    }
  }, [active, scoped, classes, students, attendance, fees, exams, date, month, classFilter])

  const totals = useMemo(() => {
    if (active === 'fee-collection') {
      const summary = summarizeFees(fees.filter((f) => f.month === month))
      return `Collected ₹${summary.collected.toLocaleString('en-IN')} of ₹${summary.expected.toLocaleString('en-IN')} (${formatPercent(summary.collectionRate, 0)})`
    }
    if (active === 'pending-fees') {
      const pending = fees
        .filter((f) => f.amountPaid < f.amountDue)
        .reduce((sum, f) => sum + (f.amountDue - f.amountPaid), 0)
      return `Total outstanding ₹${pending.toLocaleString('en-IN')}`
    }
    return `${rows.length} record(s)`
  }, [active, rows, fees, month])

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate, preview and export school reports as CSV"
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
        <div className="space-y-3 xl:col-span-1">
          {REPORTS.map((r) => (
            <button
              key={r.key}
              onClick={() => setActive(r.key)}
              className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                active === r.key
                  ? 'border-royal-500 bg-white shadow-card'
                  : 'border-slate-200 bg-white hover:border-royal-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                    active === r.key ? 'bg-royal-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <r.icon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900">{r.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">
                    {r.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="xl:col-span-3">
          <SectionCard title={title} subtitle={description} icon={icon} actions={
            <button onClick={() => exportToCsv(`${active}-report`, rows)} className="btn-primary">
              <Download size={16} /> Export CSV
            </button>
          }>
            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Class</label>
                <select
                  className="input"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                >
                  <option value="all">All Classes</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      Class {c.standard}-{c.section}
                    </option>
                  ))}
                </select>
              </div>
              {(active === 'daily-attendance' || active === 'class-attendance') && (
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
              )}
              {(active === 'monthly-attendance' || active === 'fee-collection') && (
                <div>
                  <label className="label">Month</label>
                  <select
                    className="input"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {monthLabelLong(m)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex items-end">
                <div className="w-full rounded-xl bg-slate-50 px-4 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Summary
                  </p>
                  <p className="text-sm font-bold text-navy-900">{totals}</p>
                </div>
              </div>
            </div>

            <div className="table-wrap max-h-[560px] overflow-y-auto">
              <table className="w-full">
                <thead className="sticky top-0 bg-slate-50">
                  <tr>
                    {columns.map((c) => (
                      <th key={c.key} className="th">
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.slice(0, 100).map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/70">
                      {columns.map((c) => (
                        <td key={c.key} className="td">
                          {String(row[c.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > 100 && (
              <p className="mt-3 text-center text-xs text-slate-400">
                Previewing 100 of {rows.length} rows — export CSV for the full report.
              </p>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
