import { useState } from 'react'
import { Megaphone, Plus, Send, Trash2, Users } from 'lucide-react'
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
import { formatDateLong } from '@/utils/date'
import type { Announcement } from '@/types'

const CATEGORIES: Announcement['category'][] = ['General', 'Exam', 'Holiday', 'Event', 'Urgent']

const CATEGORY_TONE: Record<string, 'royal' | 'yellow' | 'green' | 'purple' | 'red'> = {
  General: 'royal',
  Exam: 'yellow',
  Holiday: 'green',
  Event: 'purple',
  Urgent: 'red',
}

export default function PrincipalAnnouncements() {
  const classes = useStore((s) => s.classes)
  const announcements = useStore((s) => s.announcements)
  const students = useStore((s) => s.students)
  const addAnnouncement = useStore((s) => s.addAnnouncement)
  const deleteAnnouncement = useStore((s) => s.deleteAnnouncement)
  const users = useStore((s) => s.users)
  const toast = useToast()

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState<Announcement['category']>('General')
  const [audienceAll, setAudienceAll] = useState(true)
  const [selected, setSelected] = useState<string[]>([])

  const publisher = (id: string) => users.find((u) => u.id === id)

  const toggleClass = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))

  const recipientCount = audienceAll
    ? students.length
    : students.filter((s) => selected.includes(s.classId)).length

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      toast.push('Please enter a title and message.', 'warning')
      return
    }
    if (!audienceAll && selected.length === 0) {
      toast.push('Select at least one class to publish to.', 'warning')
      return
    }
    addAnnouncement({
      title: title.trim(),
      body: body.trim(),
      audience: audienceAll ? 'all' : selected,
      category,
      authorId: 'USR-P1',
    })
    toast.push(
      `Announcement published to ${recipientCount} parent notification centre(s).`,
    )
    setTitle('')
    setBody('')
    setCategory('General')
    setAudienceAll(true)
    setSelected([])
  }

  return (
    <div>
      <PageHeader
        title="School Announcements"
        subtitle="Publish notices to all students or selected classes"
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <SectionCard
          title="Create Announcement"
          icon={Megaphone}
          className="xl:col-span-2"
        >
          <form onSubmit={handlePublish} className="space-y-4">
            <Field label="Title">
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Annual Sports Day — 18 December"
                required
              />
            </Field>
            <Field label="Message">
              <textarea
                className="input min-h-[120px]"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the full notice here…"
                required
              />
            </Field>
            <Field label="Category">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      category === c
                        ? 'border-royal-500 bg-royal-50 text-royal-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Audience">
              <div className="mb-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setAudienceAll(true)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    audienceAll
                      ? 'border-navy-800 bg-navy-800 text-white'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Whole School
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceAll(false)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    !audienceAll
                      ? 'border-navy-800 bg-navy-800 text-white'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Selected Classes
                </button>
              </div>

              {!audienceAll && (
                <div className="flex flex-wrap gap-2">
                  {classes.map((c) => {
                    const active = selected.includes(c.id)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleClass(c.id)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                          active
                            ? 'border-royal-500 bg-royal-50 text-royal-700'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {c.standard}-{c.section}
                      </button>
                    )
                  })}
                </div>
              )}
            </Field>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
              <span className="flex items-center gap-2 text-slate-500">
                <Users size={14} /> Recipients
              </span>
              <span className="font-bold text-navy-900">{recipientCount} parents</span>
            </div>

            <button type="submit" className="btn-primary w-full py-3">
              <Send size={16} /> Publish Announcement
            </button>
          </form>
        </SectionCard>

        <div className="xl:col-span-3">
          <SectionCard
            title="Published Notices"
            subtitle={`${announcements.length} announcement(s)`}
            icon={Megaphone}
          >
            {announcements.length === 0 ? (
              <EmptyState
                title="No announcements yet"
                message="Create your first notice using the form."
              />
            ) : (
              <ul className="space-y-4">
                {announcements.map((a) => {
                  const author = publisher(a.authorId)
                  return (
                    <li
                      key={a.id}
                      className="rounded-2xl border border-slate-200 p-4 transition hover:border-royal-200"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <Badge tone={CATEGORY_TONE[a.category]}>{a.category}</Badge>
                            <Badge tone={a.audience === 'all' ? 'navy' : 'slate'}>
                              {a.audience === 'all'
                                ? 'Whole School'
                                : (a.audience as string[]).join(', ')}
                            </Badge>
                            <span className="text-xs text-slate-400">
                              {formatDateLong(a.date)}
                            </span>
                          </div>
                          <p className="font-bold text-navy-900">{a.title}</p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-600">{a.body}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete "${a.title}"?`)) {
                              deleteAnnouncement(a.id)
                              toast.push('Announcement deleted.', 'info')
                            }
                          }}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-red-200 text-red-500 transition hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {author && (
                        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                          <Avatar name={author.name} size={24} />
                          <span className="text-xs text-slate-500">
                            Published by {author.name}
                          </span>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-2xl border border-royal-100 bg-royal-50 px-4 py-3 text-xs text-royal-700">
        <Plus size={14} />
        Publishing a notice immediately pushes it into the notification centre of every
        parent in the selected audience. WhatsApp / SMS delivery is simulated in this demo.
      </div>
    </div>
  )
}
