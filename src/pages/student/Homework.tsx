import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, Circle, NotebookPen } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { classLabelOf, findTeacher } from '@/store/analytics'
import { Badge, EmptyState, PageHeader, SectionCard, StatCard } from '@/components/ui/primitives'
import { dateKey, formatDate } from '@/utils/date'

function useDoneStore(key: string) {
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })
  const toggle = (id: string) => {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }
  return { done, toggle }
}

export default function StudentHomework() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const teachers = useStore((s) => s.teachers)
  const homework = useStore((s) => s.homework)
  const [subjectFilter, setSubjectFilter] = useState('all')

  const { done, toggle } = useDoneStore(`sps-hw-${student?.id ?? 'none'}`)
  const today = dateKey()

  const list = useMemo(() => {
    if (!student) return []
    return homework
      .filter((h) => h.classId === student.classId)
      .filter((h) => subjectFilter === 'all' || h.subject === subjectFilter)
      .sort((a, b) => b.assignedDate.localeCompare(a.assignedDate))
  }, [homework, student, subjectFilter])

  const subjects = useMemo(
    () =>
      student
        ? Array.from(
            new Set(homework.filter((h) => h.classId === student.classId).map((h) => h.subject)),
          )
        : [],
    [homework, student],
  )

  if (!student) return <EmptyState title="No student profile linked to this account" />

  const pending = list.filter((h) => !done[h.id] && h.submissionDate >= today).length
  const overdue = list.filter((h) => !done[h.id] && h.submissionDate < today).length
  const completed = list.filter((h) => done[h.id]).length

  return (
    <div>
      <PageHeader
        title="My Homework"
        subtitle={`${student.name} · ${classLabelOf(classes, student.classId)}`}
        actions={
          <select
            className="input max-w-[180px]"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="all">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        }
      />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Pending" value={pending} icon={CalendarClock} tone="yellow" />
        <StatCard label="Completed" value={completed} icon={CheckCircle2} tone="green" />
        <StatCard label="Overdue" value={overdue} icon={NotebookPen} tone="red" />
      </div>

      <div className="mt-5">
        <SectionCard title="Assigned Homework" subtitle={`${list.length} assignments`} icon={NotebookPen}>
          {list.length === 0 ? (
            <EmptyState title="No homework assigned" message="Check back later for new assignments." />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {list.map((h) => {
                const isDone = !!done[h.id]
                const isOverdue = !isDone && h.submissionDate < today
                const t = findTeacher(teachers, h.teacherId)
                return (
                  <div
                    key={h.id}
                    className={`rounded-2xl border p-4 transition ${
                      isDone
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : isOverdue
                          ? 'border-red-200 bg-red-50/30'
                          : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Badge tone="royal">{h.subject}</Badge>
                      <button
                        onClick={() => toggle(h.id)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                          isDone
                            ? 'border-emerald-300 bg-emerald-100 text-emerald-700'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {isDone ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                        {isDone ? 'Done' : 'Mark done'}
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-bold text-navy-900">{h.title}</p>
                    <p className="mt-1 text-xs leading-snug text-slate-500">{h.description}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                      <span>Assigned {formatDate(h.assignedDate)}</span>
                      <span className={isOverdue ? 'font-semibold text-red-600' : 'font-semibold'}>
                        Due {formatDate(h.submissionDate)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Assigned by {t?.name ?? 'Class Teacher'}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
