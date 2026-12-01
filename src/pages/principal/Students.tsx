import { useMemo, useState } from 'react'
import { Download, Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import type { Student } from '@/types'
import { useStore } from '@/store/useStore'
import { StudentProfileModal } from '@/components/features/StudentProfileModal'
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
import { exportToCsv } from '@/utils/csv'

const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-']

interface FormState {
  name: string
  classId: string
  rollNo: string
  gender: 'Male' | 'Female'
  dob: string
  bloodGroup: string
  address: string
  parentName: string
  parentPhone: string
  parentEmail: string
}

const EMPTY_FORM: FormState = {
  name: '',
  classId: '',
  rollNo: '',
  gender: 'Male',
  dob: '',
  bloodGroup: 'O+',
  address: '',
  parentName: '',
  parentPhone: '',
  parentEmail: '',
}

export default function PrincipalStudents() {
  const students = useStore((s) => s.students)
  const classes = useStore((s) => s.classes)
  const addStudent = useStore((s) => s.addStudent)
  const updateStudent = useStore((s) => s.updateStudent)
  const deleteStudent = useStore((s) => s.deleteStudent)
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [profile, setProfile] = useState<Student | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter((s) => {
      if (classFilter !== 'all' && s.classId !== classFilter) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        s.rollNo.includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
      )
    })
  }, [students, query, classFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, classId: classes[0]?.id ?? '' })
    setFormOpen(true)
  }

  const openEdit = (student: Student) => {
    setEditing(student)
    setForm({
      name: student.name,
      classId: student.classId,
      rollNo: student.rollNo,
      gender: student.gender,
      dob: student.dob,
      bloodGroup: student.bloodGroup,
      address: student.address,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      parentEmail: student.parentEmail,
    })
    setFormOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.classId || !form.rollNo.trim()) {
      toast.push('Please fill in name, class and roll number.', 'warning')
      return
    }
    if (editing) {
      updateStudent(editing.id, form)
      toast.push(`${form.name} updated successfully.`)
    } else {
      addStudent(form)
      toast.push(`${form.name} admitted to Class ${form.classId.slice(0, -1)}-${form.classId.slice(-1)}.`)
    }
    setFormOpen(false)
  }

  const handleDelete = (student: Student) => {
    if (
      window.confirm(
        `Remove ${student.name} (Roll ${student.rollNo})? This also deletes their fee and exam records.`,
      )
    ) {
      deleteStudent(student.id)
      toast.push(`${student.name} removed from the register.`, 'info')
    }
  }

  const handleExport = () => {
    exportToCsv(
      'students-register',
      filtered.map((s) => ({
        'Admission No': s.admissionNo,
        'Name': s.name,
        'Class': `${s.classId.slice(0, -1)}-${s.classId.slice(-1)}`,
        'Roll No': s.rollNo,
        'Gender': s.gender,
        'DOB': s.dob,
        'Blood Group': s.bloodGroup,
        'Parent Name': s.parentName,
        'Parent Contact': s.parentPhone,
        'Parent Email': s.parentEmail,
        'Address': s.address,
      })),
    )
  }

  const update = (key: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <div>
      <PageHeader
        title="Student Management"
        subtitle={`${students.length} students enrolled across ${classes.length} class sections`}
        actions={
          <>
            <button onClick={handleExport} className="btn-ghost">
              <Download size={16} /> Export
            </button>
            <button onClick={openAdd} className="btn-primary">
              <Plus size={16} /> Add Student
            </button>
          </>
        }
      />

      <SectionCard
        title="Student Register"
        icon={Users}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="input w-56 py-2 pl-9"
                placeholder="Search name, roll, parent…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="input w-40 py-2"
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
        }
      >
        {filtered.length === 0 ? (
          <EmptyState
            title="No students found"
            message="Try adjusting the search or class filter."
          />
        ) : (
          <div className="table-wrap">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th">Student</th>
                  <th className="th">Class</th>
                  <th className="th">Roll</th>
                  <th className="th">Parent / Guardian</th>
                  <th className="th">Contact</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition hover:bg-slate-50/70">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size={38} />
                        <div>
                          <p className="font-semibold text-navy-900">{s.name}</p>
                          <p className="text-xs text-slate-500">{s.admissionNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <Badge tone="royal">
                        {s.classId.slice(0, -1)}-{s.classId.slice(-1)}
                      </Badge>
                    </td>
                    <td className="td font-semibold">{s.rollNo}</td>
                    <td className="td">{s.parentName}</td>
                    <td className="td text-slate-500">{s.parentPhone}</td>
                    <td className="td">
                      <div className="flex justify-end gap-1.5">
                        <IconButton title="View profile" onClick={() => setProfile(s)}>
                          <Eye size={15} />
                        </IconButton>
                        <IconButton title="Edit" onClick={() => openEdit(s)}>
                          <Pencil size={15} />
                        </IconButton>
                        <IconButton title="Delete" danger onClick={() => handleDelete(s)}>
                          <Trash2 size={15} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* ------------------------------------------------------------- form */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Student' : 'Admit New Student'}
        subtitle={
          editing
            ? `Updating record for ${editing.name}`
            : 'Student and parent login accounts are created automatically'
        }
        size="lg"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSubmit}>
              {editing ? 'Save Changes' : 'Admit Student'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full Name">
            <input
              className="input"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="e.g. Aarav Sharma"
              required
            />
          </Field>
          <Field label="Class & Section">
            <select
              className="input"
              value={form.classId}
              onChange={(e) => update('classId', e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Class {c.standard}-{c.section}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Roll Number">
            <input
              className="input"
              value={form.rollNo}
              onChange={(e) => update('rollNo', e.target.value)}
              placeholder="e.g. 6"
              required
            />
          </Field>
          <Field label="Gender">
            <select
              className="input"
              value={form.gender}
              onChange={(e) => update('gender', e.target.value)}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </Field>
          <Field label="Date of Birth">
            <input
              type="date"
              className="input"
              value={form.dob}
              onChange={(e) => update('dob', e.target.value)}
            />
          </Field>
          <Field label="Blood Group">
            <select
              className="input"
              value={form.bloodGroup}
              onChange={(e) => update('bloodGroup', e.target.value)}
            >
              {BLOOD_GROUPS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Parent / Guardian Name">
            <input
              className="input"
              value={form.parentName}
              onChange={(e) => update('parentName', e.target.value)}
              placeholder="e.g. Suresh Sharma"
            />
          </Field>
          <Field label="Parent Contact Number">
            <input
              className="input"
              value={form.parentPhone}
              onChange={(e) => update('parentPhone', e.target.value)}
              placeholder="+91 98XXXXXXXX"
            />
          </Field>
          <Field label="Parent Email (login id)" className="sm:col-span-2">
            <input
              type="email"
              className="input"
              value={form.parentEmail}
              onChange={(e) => update('parentEmail', e.target.value)}
              placeholder="parent@example.com"
            />
          </Field>
          <Field label="Residential Address" className="sm:col-span-2">
            <textarea
              className="input min-h-[80px]"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              placeholder="Village, Tehsil, District"
            />
          </Field>
        </form>
      </Modal>

      <StudentProfileModal student={profile} onClose={() => setProfile(null)} />
    </div>
  )
}
