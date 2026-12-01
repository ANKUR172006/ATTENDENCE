import { useMemo, useState } from 'react'
import { CalendarPlus, NotebookPen, Send, Trash2 } from 'lucide-react'
import { useLinkedTeacher } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { useToast } from '@/components/ui/Toast'
import { Field } from '@/components/ui/form'
import {
  Badge,
  EmptyState,
  PageHeader,
  SectionCard,
} from '@/components/ui/primitives'
import { addDays, dateKey, formatDateLong } from '@/utils/date'

export default function TeacherHomework() {
  const teacher = useLinkedTeacher()
  const classes = useStore((s) => s.classes)
  const homework = useStore((s) => s.homework)
  const addHomework = useStore((s) => s.addHomework)
  const deleteHomework = useStore((s) => s.deleteHomework)
  const toast = useToast()

  const myRooms = useMemo(
    () => classes.filter((c) => teacher?.classIds.includes(c.id)),
    [classes, teacher],
  )

  const [classId, setClassId] = useState(myRooms[0]?.id ?? '')
  const [subject, setSubject] = useState(myRooms[0]?.subjects[0] ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignedDate, setAssignedDate] = useState(dateKey())
  const [submissionDate, setSubmissionDate] = useState(dateKey(addDays(new Date(), 4)))

  const selectedRoom = myRooms.find((r) => r.id === classId)
  const myHomework = homework
    .filter((h) => teacher?.classIds.includes(h.classId))
    .slice()
    .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))

  const handleClassChange = (value: string) => {
    setClassId(value)
    const room = myRooms.find((r) => r.id === value)
    if (room) setSubject(room.subjects[0])
  }

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!teacher || !classId || !subject || !title.trim()) {
      toast.push('Please fill class, subject and title.', 'warning')
      return
    }
    addHomework({
      classId,
      subject,
      title: title.trim(),
      description: description.trim() || 'Please complete the assigned work in your notebook.',
      assignedDate,
      submissionDate,
      teacherId: teacher.id,
    })
    const count = useStore.getState().students.filter((s) => s.classId === classId).length
    toast.push(`Homework published to ${count} students and their parents.`)
    setTitle('')
    setDescription('')
  }

  if (!teacher) return <EmptyState title="No teacher profile linked" />

  return (
    <div>
      <PageHeader
        title="Homework Management"
        subtitle="Publish homework that instantly appears on student and parent dashboards"
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <SectionCard title="Assign Homework" icon={NotebookPen} className="xl:col-span-2">
          <form onSubmit={handlePublish} className="space-y-4">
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
                {(selectedRoom?.subjects ?? []).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Homework Title">
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chapter 5 — Exercise 5.2"
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                className="input min-h-[110px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instructions for students…"
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Assigned Date">
                <input
                  type="date"
                  className="input"
                  value={assignedDate}
                  onChange={(e) => setAssignedDate(e.target.value)}
                />
              </Field>
              <Field label="Submission Date">
                <input
                  type="date"
                  className="input"
                  value={submissionDate}
                  min={assignedDate}
                  onChange={(e) => setSubmissionDate(e.target.value)}
                />
              </Field>
            </div>
            <button type="submit" className="btn-primary w-full py-3">
              <Send size={16} /> Publish Homework
            </button>
          </form>
        </SectionCard>

        <div className="xl:col-span-3">
          <SectionCard
            title="Assigned Homework"
            subtitle={`${myHomework.length} assignment(s) for your classes`}
            icon={CalendarPlus}
          >
            {myHomework.length === 0 ? (
              <EmptyState title="No homework assigned yet" />
            ) : (
              <ul className="space-y-3">
                {myHomework.map((h) => {
                  const overdue = h.submissionDate < dateKey()
                  return (
                    <li
                      key={h.id}
                      className="rounded-2xl border border-slate-200 p-4 transition hover:border-royal-200"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <Badge tone="royal">{h.subject}</Badge>
                            <Badge tone="navy">
                              {h.classId.slice(0, -1)}-{h.classId.slice(-1)}
                            </Badge>
                            <Badge tone={overdue ? 'red' : 'green'}>
                              {overdue ? 'Past due' : 'Active'}
                            </Badge>
                          </div>
                          <p className="font-semibold text-navy-900">{h.title}</p>
                          <p className="mt-1 text-sm text-slate-600">{h.description}</p>
                          <p className="mt-2 text-xs text-slate-400">
                            Assigned {formatDateLong(h.assignedDate)} · Due{' '}
                            {formatDateLong(h.submissionDate)}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete homework "${h.title}"?`)) {
                              deleteHomework(h.id)
                              toast.push('Homework removed.', 'info')
                            }
                          }}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-red-200 text-red-500 transition hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
