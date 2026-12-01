import { useMemo, useState } from 'react'
import { GraduationCap, Mail, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react'
import type { Teacher } from '@/types'
import { useStore } from '@/store/useStore'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Field, IconButton } from '@/components/ui/form'
import {
  Avatar,
  Badge,
  EmptyState,
  PageHeader,
  SectionCard,
} from '@/components/ui/primitives'

interface FormState {
  name: string
  email: string
  phone: string
  designation: string
  qualification: string
  subjects: string[]
  classIds: string[]
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  designation: 'TGT Teacher',
  qualification: 'B.Ed.',
  subjects: [],
  classIds: [],
}

const DESIGNATIONS = ['Principal', 'PGT Teacher', 'TGT Teacher', 'PRT Teacher', 'Computer Faculty']

export default function PrincipalTeachers() {
  const teachers = useStore((s) => s.teachers)
  const classes = useStore((s) => s.classes)
  const students = useStore((s) => s.students)
  const addTeacher = useStore((s) => s.addTeacher)
  const updateTeacher = useStore((s) => s.updateTeacher)
  const deleteTeacher = useStore((s) => s.deleteTeacher)
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Teacher | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const allSubjects = useMemo(
    () => Array.from(new Set(classes.flatMap((c) => c.subjects))).sort(),
    [classes],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return teachers
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.subjects.some((s) => s.toLowerCase().includes(q)),
    )
  }, [teachers, query])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  const openEdit = (teacher: Teacher) => {
    setEditing(teacher)
    setForm({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      designation: teacher.designation,
      qualification: teacher.qualification,
      subjects: teacher.subjects,
      classIds: teacher.classIds,
    })
    setFormOpen(true)
  }

  const toggle = (key: 'subjects' | 'classIds', value: string) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((v) => v !== value)
        : [...prev[key], value],
    }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast.push('Name and email are required.', 'warning')
      return
    }
    if (editing) {
      updateTeacher(editing.id, form)
      toast.push(`${form.name}'s profile updated.`)
    } else {
      addTeacher(form)
      toast.push(`${form.name} added to the faculty.`)
    }
    setFormOpen(false)
  }

  const handleDelete = (teacher: Teacher) => {
    if (window.confirm(`Remove ${teacher.name} from the faculty?`)) {
      deleteTeacher(teacher.id)
      toast.push(`${teacher.name} removed.`, 'info')
    }
  }

  const countStudents = (teacher: Teacher) =>
    students.filter((s) => teacher.classIds.includes(s.classId)).length

  return (
    <div>
      <PageHeader
        title="Teacher Management"
        subtitle={`${teachers.length} faculty members on roll`}
        actions={
          <button onClick={openAdd} className="btn-primary">
            <Plus size={16} /> Add Teacher
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MiniStat label="Total Teachers" value={String(teachers.length)} tone="royal" />
        <MiniStat
          label="Subjects Covered"
          value={String(new Set(teachers.flatMap((t) => t.subjects)).size)}
          tone="teal"
        />
        <MiniStat
          label="Class Sections Assigned"
          value={String(new Set(teachers.flatMap((t) => t.classIds)).size)}
          tone="purple"
        />
      </div>

      <SectionCard
        title="Faculty Register"
        icon={GraduationCap}
        actions={
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              className="input w-60 py-2 pl-9"
              placeholder="Search teacher or subject…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        }
      >
        {filtered.length === 0 ? (
          <EmptyState title="No teachers found" message="Adjust your search." />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((t) => {
              const isClassTeacher = classes.some((c) => c.classTeacherId === t.id)
              return (
                <div
                  key={t.id}
                  className="rounded-2xl border border-slate-200 p-4 transition hover:border-royal-200 hover:shadow-soft"
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={t.name} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-bold text-navy-900">{t.name}</p>
                        {isClassTeacher && <Badge tone="navy">Class Teacher</Badge>}
                      </div>
                      <p className="text-xs text-slate-500">{t.designation}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{t.qualification}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <IconButton title="Edit" onClick={() => openEdit(t)}>
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton title="Remove" danger onClick={() => handleDelete(t)}>
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Mail size={13} className="text-slate-400" /> {t.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone size={13} className="text-slate-400" /> {t.phone}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.subjects.map((s) => (
                      <Badge key={s} tone="royal">
                        {s}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">
                      {t.classIds.length} class sections · {countStudents(t)} students
                    </span>
                    <span className="font-semibold text-navy-700">
                      Since {t.joinDate.slice(0, 4)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </SectionCard>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Teacher' : 'Add New Teacher'}
        subtitle="A teacher login is created automatically with password demo123"
        size="lg"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSubmit}>
              {editing ? 'Save Changes' : 'Add Teacher'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full Name">
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Kavita Rathi"
              required
            />
          </Field>
          <Field label="Designation">
            <select
              className="input"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            >
              {DESIGNATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Email (login id)">
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@saraswati.edu"
              required
            />
          </Field>
          <Field label="Phone">
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXXXXXXX"
            />
          </Field>
          <Field label="Qualification" className="sm:col-span-2">
            <input
              className="input"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              placeholder="M.Sc., B.Ed."
            />
          </Field>

          <Field label="Subjects Taught" className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {allSubjects.map((s) => {
                const active = form.subjects.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggle('subjects', s)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-royal-500 bg-royal-50 text-royal-700'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Assigned Class Sections" className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {classes.map((c) => {
                const active = form.classIds.includes(c.id)
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle('classIds', c.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-navy-700 bg-navy-800 text-white'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {c.standard}-{c.section}
                  </button>
                )
              })}
            </div>
          </Field>
        </form>
      </Modal>
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  const colors: Record<string, string> = {
    royal: 'from-royal-500 to-royal-700',
    teal: 'from-teal-500 to-teal-700',
    purple: 'from-violet-500 to-violet-700',
  }
  return (
    <div className="card card-pad flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-extrabold text-navy-900">{value}</p>
      </div>
      <span className={`h-11 w-11 rounded-xl bg-gradient-to-br ${colors[tone] ?? colors.royal}`} />
    </div>
  )
}
