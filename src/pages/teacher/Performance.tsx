import { useMemo, useState } from 'react'
import { CalendarCheck, GraduationCap, NotebookPen, TrendingUp } from 'lucide-react'
import { useLinkedTeacher } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import {
  examScoresForStudent,
  studentAttendanceStats,
  subjectPerformance,
} from '@/store/analytics'
import { SubjectBarChart } from '@/components/features/charts'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
} from '@/components/ui/primitives'
import { dateKey, formatDateLong, recentWorkingDays } from '@/utils/date'
import { formatPercent } from '@/utils/format'

export default function TeacherPerformance() {
  const teacher = useLinkedTeacher()
  const students = useStore((s) => s.students)
  const attendance = useStore((s) => s.attendance)
  const exams = useStore((s) => s.exams)
  const homework = useStore((s) => s.homework)

  const myStudents = useMemo(
    () => students.filter((s) => teacher?.classIds.includes(s.classId)),
    [students, teacher],
  )

  const [studentId, setStudentId] = useState(myStudents[0]?.id ?? '')
  const student = myStudents.find((s) => s.id === studentId) ?? myStudents[0]
  const days = recentWorkingDays(60)

  if (!teacher) return <EmptyState title="No teacher profile linked" />
  if (!student) return <EmptyState title="No students assigned" />

  const stat = studentAttendanceStats(attendance, student.id, days)
  const scores = examScoresForStudent(exams, student.id)
  const subjects = subjectPerformance(exams, student.id)
  const avg = scores.length
    ? scores.reduce((sum, s) => sum + s.percent, 0) / scores.length
    : 0

  const homeworkForClass = homework
    .filter((h) => h.classId === student.classId)
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))

  return (
    <div>
      <PageHeader
        title="Student Performance"
        subtitle="Attendance, test marks, subject progress and homework records"
      />

      <div className="card card-pad mb-5">
        <label className="label">Select Student</label>
        <select className="input max-w-md" value={student.id} onChange={(e) => setStudentId(e.target.value)}>
          {myStudents.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — Class {s.classId.slice(0, -1)}-{s.classId.slice(-1)} (Roll {s.rollNo})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-navy-800 to-royal-700 p-5 text-white">
        <Avatar name={student.name} size={56} />
        <div className="flex-1">
          <p className="text-lg font-extrabold">{student.name}</p>
          <p className="text-sm text-navy-100">
            Class {student.classId.slice(0, -1)}-{student.classId.slice(-1)} · Roll {student.rollNo} ·
            Parent: {student.parentName}
          </p>
        </div>
        <Badge tone={avg >= 80 ? 'green' : avg >= 60 ? 'royal' : 'yellow'}>
          Overall {formatPercent(avg, 0)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Attendance"
          value={formatPercent(stat.percent)}
          icon={CalendarCheck}
          tone={stat.percent >= 90 ? 'green' : 'yellow'}
          hint={`${stat.present} present · ${stat.absent} absent`}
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
        />
        <StatCard
          label="Homework Records"
          value={homeworkForClass.length}
          icon={NotebookPen}
          tone="purple"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SectionCard
          title="Subject-wise Progress"
          subtitle="Average score per subject"
          icon={TrendingUp}
        >
          {subjects.length === 0 ? (
            <EmptyState title="No published results yet" />
          ) : (
            <>
              <SubjectBarChart
                data={subjects.map((s) => ({ subject: s.subject, percent: s.percent }))}
              />
              <div className="mt-4 space-y-2.5">
                {subjects.map((s) => (
                  <div key={s.subject} className="flex items-center gap-3">
                    <span className="w-32 shrink-0 text-sm font-medium text-navy-800">
                      {s.subject}
                    </span>
                    <ProgressBar
                      value={s.percent}
                      tone={s.percent >= 80 ? 'green' : s.percent >= 60 ? 'royal' : 'yellow'}
                    />
                    <span className="w-24 shrink-0 text-right text-xs font-semibold text-slate-500">
                      {formatPercent(s.percent, 0)} · {s.grade}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          title="Test History"
          subtitle="All published monthly test marks"
          icon={GraduationCap}
        >
          {scores.length === 0 ? (
            <EmptyState title="No test results yet" />
          ) : (
            <div className="table-wrap">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="th">Test</th>
                    <th className="th">Subject</th>
                    <th className="th">Marks</th>
                    <th className="th">%</th>
                    <th className="th">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scores
                    .slice()
                    .reverse()
                    .map((s) => (
                      <tr key={s.exam.id} className="hover:bg-slate-50/70">
                        <td className="td font-semibold">{s.exam.name}</td>
                        <td className="td">{s.exam.subject}</td>
                        <td className="td font-semibold">
                          {s.marks}/{s.maxMarks}
                        </td>
                        <td className="td">{formatPercent(s.percent, 0)}</td>
                        <td className="td">
                          <Badge
                            tone={s.percent >= 80 ? 'green' : s.percent >= 60 ? 'royal' : 'yellow'}
                          >
                            {s.grade}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard
          title="Homework Records"
          subtitle={`Assignments for Class ${student.classId.slice(0, -1)}-${student.classId.slice(-1)}`}
          icon={NotebookPen}
        >
          {homeworkForClass.length === 0 ? (
            <EmptyState title="No homework assigned" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {homeworkForClass.map((h) => {
                const overdue = h.submissionDate < dateKey()
                return (
                  <li key={h.id} className="flex items-start gap-3 py-3 first:pt-0">
                    <Badge tone="royal">{h.subject}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{h.title}</p>
                      <p className="text-xs text-slate-500">{h.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-semibold text-slate-600">
                        Due {formatDateLong(h.submissionDate)}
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
      </div>
    </div>
  )
}
