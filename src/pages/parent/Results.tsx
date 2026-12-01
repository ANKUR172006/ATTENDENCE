import { useMemo } from 'react'
import { Award, Download, GraduationCap, TrendingUp } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import {
  classLabelOf,
  examScoresForStudent,
  findTeacher,
  subjectPerformance,
} from '@/store/analytics'
import { MultiLineTrend, SubjectBarChart } from '@/components/features/charts'
import {
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { exportToCsv } from '@/utils/csv'
import { formatDateLong } from '@/utils/date'
import { formatPercent, gradeFor, gradeRemark } from '@/utils/format'

export default function ParentResults() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const teachers = useStore((s) => s.teachers)
  const exams = useStore((s) => s.exams)

  const scores = useMemo(
    () => (student ? examScoresForStudent(exams, student.id) : []),
    [exams, student],
  )
  const subjects = useMemo(
    () => (student ? subjectPerformance(exams, student.id) : []),
    [exams, student],
  )

  if (!student) return <EmptyState title="No child linked to this account" />

  const avg = scores.length
    ? scores.reduce((sum, s) => sum + s.percent, 0) / scores.length
    : 0
  const best = scores.reduce(
    (top, s) => (s.percent > (top?.percent ?? -1) ? s : top),
    scores[0],
  )

  // Trend across tests per subject
  const subjectsList = Array.from(new Set(scores.map((s) => s.exam.subject)))
  const trendData = Array.from(new Set(scores.map((s) => s.exam.name))).map((examName) => {
    const row: Record<string, string | number> = { label: examName }
    subjectsList.forEach((sub) => {
      const match = scores.find((s) => s.exam.name === examName && s.exam.subject === sub)
      if (match) row[sub] = Number(match.percent.toFixed(1))
    })
    return row
  })
  const seriesColors = ['#2544eb', '#10b981', '#f59e0b', '#7c3aed', '#ef4444', '#0f766e']
  const series = subjectsList.map((sub, i) => ({
    key: sub,
    name: sub,
    color: seriesColors[i % seriesColors.length],
  }))

  function handleExport() {
    exportToCsv(
      `${student!.name}-results.csv`,
      scores.map((s) => {
        const entry = s.exam.marks.find((m) => m.studentId === student!.id)
        return {
          Test: s.exam.name,
          Subject: s.exam.subject,
          'Max Marks': s.maxMarks,
          Obtained: s.marks,
          Percentage: Number(s.percent.toFixed(1)),
          Grade: s.grade,
          Remarks: entry?.remark ?? '',
          Date: s.exam.date,
        }
      }),
    )
  }

  return (
    <div>
      <PageHeader
        title="Monthly Test Results"
        subtitle={`${student.name} · ${classLabelOf(classes, student.classId)}`}
        actions={
          <button className="btn btn-ghost" onClick={handleExport}>
            <Download size={16} /> Export CSV
          </button>
        }
      />

      {scores.length === 0 ? (
        <EmptyState
          title="No results published yet"
          message="Monthly test results will appear here once published by the teacher."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Overall Average"
              value={formatPercent(avg, 0)}
              icon={TrendingUp}
              tone={avg >= 80 ? 'green' : avg >= 60 ? 'royal' : 'yellow'}
              hint={`Grade ${gradeFor(avg)}`}
            />
            <StatCard label="Tests Taken" value={scores.length} icon={GraduationCap} tone="royal" />
            <StatCard
              label="Best Subject"
              value={best ? best.exam.subject : '—'}
              icon={Award}
              tone="green"
              hint={best ? formatPercent(best.percent, 0) : ''}
            />
            <StatCard
              label="Subjects"
              value={subjects.length}
              icon={GraduationCap}
              tone="teal"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
            <SectionCard
              title="Progress Across Tests"
              subtitle="Percentage per subject over time"
              icon={TrendingUp}
            >
              {trendData.length <= 1 ? (
                <EmptyState title="More tests needed to chart progress" />
              ) : (
                <MultiLineTrend data={trendData} series={series} height={260} />
              )}
            </SectionCard>

            <SectionCard
              title="Subject-wise Average"
              subtitle="Published tests only"
              icon={GraduationCap}
            >
              <SubjectBarChart
                data={subjects.map((s) => ({ subject: s.subject, percent: s.percent }))}
                height={240}
              />
              <div className="mt-4 space-y-3">
                {subjects.map((s) => (
                  <div key={s.subject} className="flex items-center gap-3">
                    <span className="w-32 shrink-0 text-sm font-medium text-navy-800">
                      {s.subject}
                    </span>
                    <ProgressBar
                      value={s.percent}
                      tone={s.percent >= 80 ? 'green' : s.percent >= 60 ? 'royal' : 'yellow'}
                    />
                    <span className="w-20 shrink-0 text-right text-xs font-semibold text-slate-500">
                      {formatPercent(s.percent, 0)} · {s.grade}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          <div className="mt-5">
            <SectionCard
              title="Detailed Marksheet"
              subtitle="Subject · max marks · obtained · percentage · grade · remarks"
              icon={GraduationCap}
            >
              <div className="table-wrap">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="th">Test</th>
                      <th className="th">Subject</th>
                      <th className="th">Max</th>
                      <th className="th">Obtained</th>
                      <th className="th">Percentage</th>
                      <th className="th">Grade</th>
                      <th className="th">Remarks</th>
                      <th className="th">Teacher</th>
                      <th className="th">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scores
                      .slice()
                      .reverse()
                      .map((s) => {
                        const entry = s.exam.marks.find((m) => m.studentId === student.id)
                        const t = findTeacher(teachers, s.exam.teacherId)
                        return (
                          <tr key={s.exam.id} className="hover:bg-slate-50/70">
                            <td className="td font-semibold">{s.exam.name}</td>
                            <td className="td">
                              <Badge tone="royal">{s.exam.subject}</Badge>
                            </td>
                            <td className="td">{s.maxMarks}</td>
                            <td className="td font-semibold">{s.marks}</td>
                            <td className="td">{formatPercent(s.percent, 0)}</td>
                            <td className="td">
                              <Badge
                                tone={s.percent >= 80 ? 'green' : s.percent >= 60 ? 'royal' : 'yellow'}
                              >
                                {s.grade}
                              </Badge>
                            </td>
                            <td className="td text-xs text-slate-500">
                              {entry?.remark || gradeRemark(s.percent)}
                            </td>
                            <td className="td text-xs text-slate-500">{t?.name ?? '—'}</td>
                            <td className="td text-xs text-slate-500">{formatDateLong(s.exam.date)}</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        </>
      )}
    </div>
  )
}
