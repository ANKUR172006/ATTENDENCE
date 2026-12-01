import { useEffect, useMemo, useState } from 'react'
import { ClipboardList, FileCheck2, Pencil, Save, Send } from 'lucide-react'
import type { MarkEntry } from '@/types'
import { useLinkedTeacher } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { useToast } from '@/components/ui/Toast'
import { Field } from '@/components/ui/form'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  SectionCard,
} from '@/components/ui/primitives'
import { dateKey, formatDateLong, monthKey, monthLabelLong } from '@/utils/date'
import { gradeFor, gradeRemark } from '@/utils/format'

export default function TeacherExams() {
  const teacher = useLinkedTeacher()
  const classes = useStore((s) => s.classes)
  const students = useStore((s) => s.students)
  const exams = useStore((s) => s.exams)
  const addExam = useStore((s) => s.addExam)
  const updateExamMarks = useStore((s) => s.updateExamMarks)
  const publishExam = useStore((s) => s.publishExam)
  const toast = useToast()

  const myRooms = useMemo(
    () => classes.filter((c) => teacher?.classIds.includes(c.id)),
    [classes, teacher],
  )

  const [classId, setClassId] = useState(myRooms[0]?.id ?? '')
  const [subject, setSubject] = useState(myRooms[0]?.subjects[0] ?? '')
  const [testName, setTestName] = useState(`Monthly Test — ${monthLabelLong(monthKey())}`)
  const [maxMarks, setMaxMarks] = useState(50)
  const [date, setDate] = useState(dateKey())
  const [marks, setMarks] = useState<Record<string, string>>({})
  const [editingExamId, setEditingExamId] = useState<string | null>(null)

  const room = myRooms.find((r) => r.id === classId)
  const roster = useMemo(
    () =>
      students
        .filter((s) => s.classId === classId)
        .sort((a, b) => Number(a.rollNo) - Number(b.rollNo)),
    [students, classId],
  )

  const myExams = exams
    .filter((e) => teacher?.classIds.includes(e.classId))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))

  useEffect(() => {
    // reset entries when the class changes
    setMarks({})
    setEditingExamId(null)
  }, [classId])

  const handleClassChange = (value: string) => {
    setClassId(value)
    const r = myRooms.find((c) => c.id === value)
    if (r) setSubject(r.subjects[0])
  }

  const setMark = (studentId: string, value: string) => {
    const numeric = value.replace(/[^0-9]/g, '')
    setMarks((prev) => ({ ...prev, [studentId]: numeric }))
  }

  const buildEntries = (): MarkEntry[] =>
    roster.map((s) => {
      const raw = Number(marks[s.id] ?? 0)
      const obtained = Math.max(0, Math.min(maxMarks, raw))
      const percent = maxMarks ? (obtained / maxMarks) * 100 : 0
      return {
        studentId: s.id,
        marks: obtained,
        grade: gradeFor(percent),
        remark: gradeRemark(percent),
      }
    })

  const saveDraft = () => {
    if (!teacher) return
    if (editingExamId) {
      updateExamMarks(editingExamId, buildEntries())
      toast.push('Marks updated.')
      return
    }
    addExam({
      name: testName,
      classId,
      subject,
      maxMarks,
      date,
      teacherId: teacher.id,
      marks: buildEntries(),
    })
    toast.push('Marks saved as draft. Publish when ready.')
    setMarks({})
  }

  const saveAndPublish = () => {
    if (!teacher) return
    if (editingExamId) {
      updateExamMarks(editingExamId, buildEntries())
      publishExam(editingExamId)
      toast.push('Marks updated and results published to students & parents.')
      setEditingExamId(null)
      setMarks({})
      return
    }
    const exam = addExam({
      name: testName,
      classId,
      subject,
      maxMarks,
      date,
      teacherId: teacher.id,
      marks: buildEntries(),
    })
    publishExam(exam.id)
    toast.push('Results published — students and parents can now view the marks.')
    setMarks({})
  }

  const loadExamForEdit = (id: string) => {
    const exam = exams.find((e) => e.id === id)
    if (!exam) return
    setEditingExamId(id)
    setClassId(exam.classId)
    setSubject(exam.subject)
    setTestName(exam.name)
    setMaxMarks(exam.maxMarks)
    setDate(exam.date)
    const next: Record<string, string> = {}
    exam.marks.forEach((m) => {
      next[m.studentId] = String(m.marks)
    })
    setMarks(next)
    toast.push(`Loaded ${exam.subject} marks for editing.`, 'info')
  }

  if (!teacher) return <EmptyState title="No teacher profile linked" />

  return (
    <div>
      <PageHeader
        title="Monthly Tests & Marks"
        subtitle="Enter marks, auto-calculate percentage and grades, then publish results"
      />

      <SectionCard
        title={editingExamId ? 'Edit Marks' : 'Create Test & Enter Marks'}
        icon={ClipboardList}
        actions={
          editingExamId ? (
            <Badge tone="yellow">Editing saved test</Badge>
          ) : (
            <Badge tone="royal">New test</Badge>
          )
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Class & Section">
            <select className="input" value={classId} onChange={(e) => handleClassChange(e.target.value)}>
              {myRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Class {r.standard}-{r.section}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Subject">
            <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {(room?.subjects ?? []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Test Name">
            <input className="input" value={testName} onChange={(e) => setTestName(e.target.value)} />
          </Field>
          <Field label="Maximum Marks">
            <input
              type="number"
              className="input"
              value={maxMarks}
              min={1}
              onChange={(e) => setMaxMarks(Number(e.target.value))}
            />
          </Field>
          <Field label="Test Date">
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
        </div>
      </SectionCard>

      <div className="mt-5">
        <SectionCard
          title={`Marks Entry — Class ${classId.slice(0, -1)}-${classId.slice(-1)}`}
          subtitle={`${roster.length} students · ${subject} · Max ${maxMarks} marks`}
          icon={FileCheck2}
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
                    <th className="th w-32">Marks Obtained</th>
                    <th className="th">Percentage</th>
                    <th className="th">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roster.map((s, i) => {
                    const raw = Number(marks[s.id] ?? 0)
                    const obtained = Math.max(0, Math.min(maxMarks, raw))
                    const percent = maxMarks ? (obtained / maxMarks) * 100 : 0
                    const hasValue = marks[s.id] !== undefined && marks[s.id] !== ''
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="td text-slate-400">{i + 1}</td>
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <Avatar name={s.name} size={32} />
                            <span className="font-semibold text-navy-900">{s.name}</span>
                          </div>
                        </td>
                        <td className="td font-semibold">{s.rollNo}</td>
                        <td className="td">
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              className="input w-20 py-1.5 text-center"
                              value={marks[s.id] ?? ''}
                              onChange={(e) => setMark(s.id, e.target.value)}
                              placeholder="—"
                            />
                            <span className="text-xs text-slate-400">/ {maxMarks}</span>
                          </div>
                        </td>
                        <td className="td font-semibold text-navy-800">
                          {hasValue ? `${percent.toFixed(1)}%` : '—'}
                        </td>
                        <td className="td">
                          {hasValue ? (
                            <Badge
                              tone={percent >= 80 ? 'green' : percent >= 60 ? 'royal' : percent >= 40 ? 'yellow' : 'red'}
                            >
                              {gradeFor(percent)}
                            </Badge>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            {editingExamId && (
              <button
                className="btn-ghost"
                onClick={() => {
                  setEditingExamId(null)
                  setMarks({})
                }}
              >
                Cancel Edit
              </button>
            )}
            <button className="btn-ghost" onClick={saveDraft}>
              <Save size={16} /> Save as Draft
            </button>
            <button className="btn-primary" onClick={saveAndPublish}>
              <Send size={16} /> Save & Publish Results
            </button>
          </div>
        </SectionCard>
      </div>

      <div className="mt-5">
        <SectionCard title="My Tests" subtitle={`${myExams.length} test(s)`} icon={ClipboardList}>
          {myExams.length === 0 ? (
            <EmptyState title="No tests created yet" />
          ) : (
            <div className="table-wrap">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="th">Test</th>
                    <th className="th">Class</th>
                    <th className="th">Subject</th>
                    <th className="th">Date</th>
                    <th className="th">Average</th>
                    <th className="th">Status</th>
                    <th className="th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myExams.map((e) => {
                    const percents = e.marks.map((m) => (m.marks / e.maxMarks) * 100)
                    const avg = percents.length
                      ? percents.reduce((a, b) => a + b, 0) / percents.length
                      : 0
                    return (
                      <tr key={e.id} className="hover:bg-slate-50/70">
                        <td className="td font-semibold">{e.name}</td>
                        <td className="td">
                          {e.classId.slice(0, -1)}-{e.classId.slice(-1)}
                        </td>
                        <td className="td">{e.subject}</td>
                        <td className="td text-slate-500">{formatDateLong(e.date)}</td>
                        <td className="td font-semibold text-royal-700">{avg.toFixed(1)}%</td>
                        <td className="td">
                          <Badge tone={e.published ? 'green' : 'yellow'}>
                            {e.published ? 'Published' : 'Draft'}
                          </Badge>
                        </td>
                        <td className="td">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => loadExamForEdit(e.id)}
                              className="btn-ghost px-3 py-1.5 text-xs"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            {!e.published && (
                              <button
                                onClick={() => {
                                  publishExam(e.id)
                                  toast.push('Results published to students & parents.')
                                }}
                                className="btn-primary px-3 py-1.5 text-xs"
                              >
                                <Send size={13} /> Publish
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
