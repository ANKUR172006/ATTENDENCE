import { useMemo, useState } from 'react'
import { BookOpen, Megaphone } from 'lucide-react'
import { useLinkedStudent } from '@/hooks/useAuth'
import { useStore } from '@/store/useStore'
import { classLabelOf } from '@/store/analytics'
import { Badge, EmptyState, PageHeader, SectionCard } from '@/components/ui/primitives'
import { formatDate, formatDateFull } from '@/utils/date'

const CATEGORY_TONE: Record<string, 'red' | 'royal' | 'green' | 'purple' | 'slate'> = {
  Urgent: 'red',
  Exam: 'royal',
  Holiday: 'green',
  Event: 'purple',
  General: 'slate',
}

export default function StudentAnnouncements() {
  const student = useLinkedStudent()
  const classes = useStore((s) => s.classes)
  const announcements = useStore((s) => s.announcements)
  const [category, setCategory] = useState('all')

  const notices = useMemo(() => {
    if (!student) return []
    return announcements
      .filter((a) => a.audience === 'all' || a.audience.includes(student.classId))
      .filter((a) => category === 'all' || a.category === category)
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [announcements, student, category])

  if (!student) return <EmptyState title="No student profile linked to this account" />

  const categories = ['all', 'General', 'Exam', 'Holiday', 'Event', 'Urgent']

  return (
    <div>
      <PageHeader
        title="School Announcements"
        subtitle={`Notices for ${student.name} · ${classLabelOf(classes, student.classId)}`}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === c
                ? 'bg-navy-800 text-white'
                : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {c === 'all' ? 'All' : c}
          </button>
        ))}
      </div>

      {notices.length === 0 ? (
        <EmptyState title="No announcements" message="There are no notices in this category." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {notices.map((a) => (
            <SectionCard key={a.id} className="h-full">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600">
                  <Megaphone size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={CATEGORY_TONE[a.category] ?? 'slate'}>{a.category}</Badge>
                    <span className="text-[11px] text-slate-400">{formatDate(a.date)}</span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-navy-900">{a.title}</p>
                  <p className="mt-1 text-xs leading-snug text-slate-500">{a.body}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <BookOpen size={12} /> {formatDateFull(a.date)}
                  </p>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  )
}
