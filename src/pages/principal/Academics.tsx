import { useMemo, useState } from 'react'
import { Award, Download, GraduationCap, TrendingDown, TrendingUp } from 'lucide-react'
import { useStore } from '@/store/useStore'
import {
  classPerformance,
  examScoresForStudent,
  rankStudents,
  studentAveragePercent,
} from '@/store/analytics'
import { ClassAttendanceBar, SubjectBarChart } from '@/components/features/charts'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { formatDateLong, monthLabelLong } from '@/utils/date'
import { formatPercent } from '@/utils/format'
import { exportToCsv } from '@/utils/csv'

export default function PrincipalAcademics() {
  const students = useStore((s) => s.students)
  const classes = useStore((s) => s.classes)
  const exams = useStore((s) => s.exams)

  const [classFilter, setClassFilter] = useState('all')
  const [examFilter, setExamFilter] = useState('all')

  const published = useMemo(() => exams.filter((e) => e.published), [exams])

  const examOptions = useMemo(
    () =>
      Array.from(new Set(published.map((e) => e.name))).sort().reverse(),
    [published],
  )

  const filteredExams = useMemo(
    () =>
      published.filter((e) => {
        if (classFilter !== 'all' && e.classId !== classFilter) return false
        if (examFilter !== 'all' && e.name !== examFilter) return false
        return true
      }),
    [published, classFilter, examFilter],
  )

  const classWise = classes.map((c) => {
    const ids = students.filter((s) => s.classId === c.id).map((s) => s.id)
    const avg = classPerformance(published, ids)
    return { label: `${c.standard}-${c.section}`, percent: avg }
  })

  const subjectWise = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>()
    filteredExams.forEach((exam) => {
      exam.marks.forEach((m) => {
        const cur = map.get(exam.subject) ?? { total: 0, count: 0 }
        cur.total += (m.marks / exam.maxMarks) * 100
        cur.count++
        map.set(exam.subject, cur)
      })
    })
    return Array.from(map.entries())
      .map(([subject, v]) => ({
        subject,
        percent: v.count ? Number((v.total / v.count).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.percent - a.percent)
  }, [filteredExams])

  const ranked = rankStudents(students, published, classFilter === 'all' ? undefined : classFilter)
  const top = ranked.slice(0, 6)
  const needsImprovement = ranked
    .filter((r) => r.percent < 55)
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 6)

  const overallAvg = ranked.length
    ? ranked.reduce((sum, r) => sum + r.percent, 0) / ranked.length
    : 0
  const passRate = ranked.length
    ? (ranked.filter((r) => r.percent >= 33).length / ranked.length) * 100
    : 0

  const latestExamName = examOptions[0]
  const latestMonth = (() => {
    const exam = published.find((e) => e.name === latestExamName)
    return exam ? monthLabelLong(exam.date.slice(0, 7)) : ''
  })()

  const handleExport = () => {
    exportToCsv(
      'academic-performance',
      ranked.map((r, i) => ({
        'Rank': i + 1,
        'Student': r.student.name,
        'Class': `${r.student.classId.slice(0, -1)}-${r.student.classId.slice(-1)}`,
        'Average %': r.percent,
        'Grade': r.grade,
      })),
    )
  }

  return (
    <div>
      <PageHeader
        title="Academic Management"
        subtitle={
          latestMonth
            ? `Monthly test performance · ${latestMonth}`
            : 'Monthly test performance'
        }
        actions={
          <button onClick={handleExport} className="btn-ghost">
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="School Average"
          value={formatPercent(overallAvg)}
          icon={TrendingUp}
          tone="royal"
          hint="Across published tests"
        />
        <StatCard
          label="Pass Rate"
          value={formatPercent(passRate, 0)}
          icon={Award}
          tone="green"
          hint="Students scoring above 33%"
        />
        <StatCard
          label="Students Assessed"
          value={ranked.length}
          icon={GraduationCap}
          tone="navy"
        />
        <StatCard
          label="Tests Published"
          value={published.length}
          icon={Award}
          tone="purple"
        />
      </div>

      <div className="card card-pad mt-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          <div>
            <label className="label">Test</label>
            <select
              className="input"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
            >
              <option value="all">All Monthly Tests</option>
              {examOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Class-wise Performance"
          subtitle="Average score per class section"
          icon={GraduationCap}
        >
          <ClassAttendanceBar data={classWise} />
        </SectionCard>
        <SectionCard
          title="Subject-wise Performance"
          subtitle="Average score per subject"
          icon={TrendingUp}
        >
          <SubjectBarChart data={subjectWise} color="#1e2caf" />
        </SectionCard>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Top Performing Students"
          subtitle="Highest monthly test averages"
          icon={Award}
        >
          <ul className="space-y-3">
            {top.map((r, i) => (
              <li key={r.student.id} className="flex items-center gap-3">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                    i === 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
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
                <div className="w-28">
                  <ProgressBar value={r.percent} tone="green" />
                </div>
                <span className="w-12 shrink-0 text-right text-sm font-bold text-navy-900">
                  {formatPercent(r.percent, 0)}
                </span>
                <Badge tone="green">{r.grade}</Badge>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="Needs Academic Improvement"
          subtitle="Students scoring below 55%"
          icon={TrendingDown}
        >
          {needsImprovement.length === 0 ? (
            <EmptyState
              title="No students flagged"
              message="Every assessed student is above the 55% threshold."
            />
          ) : (
            <ul className="space-y-3">
              {needsImprovement.map((r) => (
                <li key={r.student.id} className="flex items-center gap-3">
                  <Avatar name={r.student.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-900">
                      {r.student.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Class {r.student.classId.slice(0, -1)}-{r.student.classId.slice(-1)} ·
                      Parent {r.student.parentPhone}
                    </p>
                  </div>
                  <div className="w-28">
                    <ProgressBar value={r.percent} tone="red" />
                  </div>
                  <span className="w-12 shrink-0 text-right text-sm font-bold text-red-600">
                    {formatPercent(r.percent, 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title="Examination Register"
          subtitle="Published monthly tests and averages"
          icon={GraduationCap}
        >
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Test</th>
                  <th className="th">Class</th>
                  <th className="th">Subject</th>
                  <th className="th">Date</th>
                  <th className="th">Max</th>
                  <th className="th">Average</th>
                  <th className="th">Highest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExams.slice(0, 14).map((exam) => {
                  const percents = exam.marks.map((m) => (m.marks / exam.maxMarks) * 100)
                  const avg = percents.length
                    ? percents.reduce((a, b) => a + b, 0) / percents.length
                    : 0
                  const high = percents.length ? Math.max(...percents) : 0
                  return (
                    <tr key={exam.id} className="hover:bg-slate-50/70">
                      <td className="td font-semibold">{exam.name}</td>
                      <td className="td">
                        {exam.classId.slice(0, -1)}-{exam.classId.slice(-1)}
                      </td>
                      <td className="td">{exam.subject}</td>
                      <td className="td text-slate-500">{formatDateLong(exam.date)}</td>
                      <td className="td">{exam.maxMarks}</td>
                      <td className="td font-semibold text-royal-700">
                        {formatPercent(avg, 0)}
                      </td>
                      <td className="td font-semibold text-emerald-600">
                        {formatPercent(high, 0)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* spot check: student-level detail */}
      <div className="mt-5">
        <SectionCard title="Student Score Cards" subtitle="Individual averages across all tests" icon={GraduationCap}>
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Student</th>
                  <th className="th">Class</th>
                  <th className="th">Tests Taken</th>
                  <th className="th">Average</th>
                  <th className="th">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ranked.slice(0, 12).map((r) => (
                  <tr key={r.student.id} className="hover:bg-slate-50/70">
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.student.name} size={30} />
                        <span className="font-semibold text-navy-900">{r.student.name}</span>
                      </div>
                    </td>
                    <td className="td">
                      {r.student.classId.slice(0, -1)}-{r.student.classId.slice(-1)}
                    </td>
                    <td className="td">
                      {examScoresForStudent(published, r.student.id).length}
                    </td>
                    <td className="td font-semibold">
                      {formatPercent(studentAveragePercent(published, r.student.id), 0)}
                    </td>
                    <td className="td">
                      <Badge tone={r.percent >= 80 ? 'green' : r.percent >= 60 ? 'royal' : 'yellow'}>
                        {r.grade}
                      </Badge>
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
