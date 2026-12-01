import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Announcement,
  AppNotification,
  AttendanceMap,
  AttendanceStatus,
  ClassRoom,
  Exam,
  FeeRecord,
  Homework,
  MarkEntry,
  NotificationType,
  Role,
  Student,
  Teacher,
  User,
} from '@/types'
import { createSeedData } from '@/data/seed'
import { FEE_BY_STANDARD } from '@/data/school'
import { dateKey, formatDateLong, monthKey, parseKey } from '@/utils/date'

let counter = 0
function uid(prefix: string): string {
  counter += 1
  return `${prefix}${Date.now().toString(36).toUpperCase()}${counter}`
}

export interface SchoolState {
  currentUserId: string | null

  users: User[]
  teachers: Teacher[]
  classes: ClassRoom[]
  students: Student[]
  attendance: AttendanceMap
  fees: FeeRecord[]
  feeStructure: Record<number, number>
  homework: Homework[]
  exams: Exam[]
  announcements: Announcement[]
  notifications: AppNotification[]

  // -- auth ----------------------------------------------------------------
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User }
  quickLogin: (role: Role) => User | null
  logout: () => void
  resetDemoData: () => void

  // -- students ------------------------------------------------------------
  addStudent: (input: NewStudentInput) => Student
  updateStudent: (id: string, patch: Partial<Student>) => void
  deleteStudent: (id: string) => void

  // -- teachers ------------------------------------------------------------
  addTeacher: (input: NewTeacherInput) => Teacher
  updateTeacher: (id: string, patch: Partial<Teacher>) => void
  deleteTeacher: (id: string) => void

  // -- attendance ----------------------------------------------------------
  saveAttendance: (
    day: string,
    records: Record<string, AttendanceStatus>,
  ) => { absent: number; late: number; present: number }

  // -- fees ----------------------------------------------------------------
  recordFeePayment: (
    feeId: string,
    amount: number,
    mode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque',
    note?: string,
  ) => void
  setFeeForStandard: (standard: number, amount: number) => void

  // -- homework ------------------------------------------------------------
  addHomework: (input: NewHomeworkInput) => Homework
  deleteHomework: (id: string) => void

  // -- examinations --------------------------------------------------------
  addExam: (input: NewExamInput) => Exam
  updateExamMarks: (id: string, marks: MarkEntry[]) => void
  publishExam: (id: string) => void

  // -- announcements -------------------------------------------------------
  addAnnouncement: (input: NewAnnouncementInput) => Announcement
  deleteAnnouncement: (id: string) => void

  // -- notifications -------------------------------------------------------
  addNotification: (
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
  ) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (userId: string) => void
}

export interface NewStudentInput {
  name: string
  rollNo: string
  classId: string
  gender: 'Male' | 'Female'
  dob: string
  bloodGroup: string
  address: string
  parentName: string
  parentPhone: string
  parentEmail: string
}

export interface NewTeacherInput {
  name: string
  email: string
  phone: string
  designation: string
  qualification: string
  subjects: string[]
  classIds: string[]
}

export interface NewHomeworkInput {
  classId: string
  subject: string
  title: string
  description: string
  assignedDate: string
  submissionDate: string
  teacherId: string
}

export interface NewExamInput {
  name: string
  classId: string
  subject: string
  maxMarks: number
  date: string
  teacherId: string
  marks: MarkEntry[]
}

export interface NewAnnouncementInput {
  title: string
  body: string
  audience: 'all' | string[]
  category: Announcement['category']
  authorId: string
}

function feeStatusOf(record: FeeRecord): 'paid' | 'partial' | 'pending' | 'overdue' {
  if (record.amountPaid >= record.amountDue) return 'paid'
  const overdue = parseKey(record.dueDate).getTime() < Date.now()
  if (overdue) return 'overdue'
  return record.amountPaid > 0 ? 'partial' : 'pending'
}

export { feeStatusOf }

const seed = createSeedData()

export const useStore = create<SchoolState>()(
  persist(
    (set, get) => ({
      currentUserId: null,

      users: seed.users,
      teachers: seed.teachers,
      classes: seed.classes,
      students: seed.students,
      attendance: seed.attendance,
      fees: seed.fees,
      feeStructure: { ...FEE_BY_STANDARD },
      homework: seed.homework,
      exams: seed.exams,
      announcements: seed.announcements,
      notifications: seed.notifications,

      // ------------------------------------------------------------------ auth
      login: (email, password) => {
        const user = get().users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        )
        if (!user) return { ok: false, error: 'No account found with this email.' }
        if (user.password !== password)
          return { ok: false, error: 'Incorrect password. Please try again.' }
        set({ currentUserId: user.id })
        return { ok: true, user }
      },

      quickLogin: (role) => {
        const user = get().users.find((u) => u.role === role)
        if (!user) return null
        set({ currentUserId: user.id })
        return user
      },

      logout: () => set({ currentUserId: null }),

      resetDemoData: () => {
        const fresh = createSeedData()
        set({
          currentUserId: null,
          ...fresh,
          feeStructure: { ...FEE_BY_STANDARD },
        })
      },

      // -------------------------------------------------------------- students
      addStudent: (input) => {
        const state = get()
        const seq = state.students.length + 1
        const studentId = uid('STU')
        const parentUserId = uid('USR-PA')
        const studentUserId = uid('USR-S')
        const nameParts = input.name.trim().split(/\s+/)

        const student: Student = {
          id: studentId,
          name: input.name.trim(),
          admissionNo: `SPS/2026/${String(seq).padStart(3, '0')}`,
          rollNo: input.rollNo,
          classId: input.classId,
          gender: input.gender,
          dob: input.dob,
          bloodGroup: input.bloodGroup,
          address: input.address,
          parentName: input.parentName,
          parentPhone: input.parentPhone,
          parentEmail: input.parentEmail,
          parentUserId,
          admissionDate: dateKey(),
          status: 'active',
        }

        const newUsers: User[] = [
          {
            id: studentUserId,
            name: student.name,
            email: `${nameParts[0].toLowerCase()}.${studentId.toLowerCase()}@saraswati.edu`,
            password: 'demo123',
            role: 'student',
            linkedId: studentId,
          },
          {
            id: parentUserId,
            name: input.parentName,
            email: input.parentEmail,
            password: 'demo123',
            role: 'parent',
            linkedId: studentId,
            phone: input.parentPhone,
          },
        ]

        // Seed the current month's fee for the new student
        const standard = Number(input.classId.slice(0, input.classId.length - 1))
        const amount = state.feeStructure[standard] ?? 1500
        const thisMonth = monthKey()
        const fee: FeeRecord = {
          id: uid('FEE'),
          studentId,
          month: thisMonth,
          amountDue: amount,
          amountPaid: 0,
          dueDate: dateKey(new Date(new Date().getFullYear(), new Date().getMonth(), 10)),
          payments: [],
        }

        set({
          students: [...state.students, student],
          users: [...state.users, ...newUsers],
          fees: [...state.fees, fee],
        })
        return student
      },

      updateStudent: (id, patch) =>
        set((s) => ({
          students: s.students.map((st) => (st.id === id ? { ...st, ...patch } : st)),
        })),

      deleteStudent: (id) =>
        set((s) => {
          const student = s.students.find((st) => st.id === id)
          const userIds = student ? [student.id, student.parentUserId] : []
          const removedUserIds = s.users
            .filter((u) => u.linkedId === id || userIds.includes(u.id))
            .map((u) => u.id)
          return {
            students: s.students.filter((st) => st.id !== id),
            users: s.users.filter((u) => !removedUserIds.includes(u.id)),
            fees: s.fees.filter((f) => f.studentId !== id),
            exams: s.exams.map((e) => ({
              ...e,
              marks: e.marks.filter((m) => m.studentId !== id),
            })),
            notifications: s.notifications.filter(
              (n) => !removedUserIds.includes(n.userId),
            ),
          }
        }),

      // -------------------------------------------------------------- teachers
      addTeacher: (input) => {
        const state = get()
        const teacherId = uid('TCH')
        const teacher: Teacher = {
          id: teacherId,
          name: input.name.trim(),
          email: input.email.trim(),
          phone: input.phone,
          designation: input.designation,
          qualification: input.qualification,
          subjects: input.subjects,
          classIds: input.classIds,
          joinDate: dateKey(),
        }
        const user: User = {
          id: uid('USR-T'),
          name: teacher.name,
          email: teacher.email,
          password: 'demo123',
          role: 'teacher',
          linkedId: teacherId,
          phone: teacher.phone,
        }
        set({
          teachers: [...state.teachers, teacher],
          users: [...state.users, user],
        })
        return teacher
      },

      updateTeacher: (id, patch) =>
        set((s) => ({
          teachers: s.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      deleteTeacher: (id) =>
        set((s) => ({
          teachers: s.teachers.filter((t) => t.id !== id),
          users: s.users.filter((u) => u.linkedId !== id),
          classes: s.classes.map((c) =>
            c.classTeacherId === id ? { ...c, classTeacherId: '' } : c,
          ),
        })),

      // ------------------------------------------------------------ attendance
      saveAttendance: (day, records) => {
        const state = get()
        const previous = state.attendance[day] ?? {}
        const nextDayMap: Record<string, AttendanceStatus> = { ...previous }
        const newNotifications: AppNotification[] = []

        let absent = 0
        let late = 0
        let present = 0

        Object.entries(records).forEach(([studentId, status]) => {
          const before = previous[studentId]
          nextDayMap[studentId] = status
          if (status === 'absent') absent++
          else if (status === 'late') late++
          else present++

          // Notify the parent when a fresh absent / late mark is recorded
          if (status !== 'present' && before !== status) {
            const student = state.students.find((s) => s.id === studentId)
            if (!student) return
            const standard = student.classId.slice(0, student.classId.length - 1)
            const roomLabel = `Class ${standard}-${student.classId.slice(-1)}`
            const message =
              status === 'absent'
                ? `Dear Parent, your child ${student.name} of ${roomLabel} has been marked ABSENT today (${formatDateLong(day)}) at Saraswati Public School, Chimnawas.`
                : `Dear Parent, your child ${student.name} of ${roomLabel} arrived LATE to school today (${formatDateLong(day)}) at Saraswati Public School, Chimnawas.`
            newNotifications.push({
              id: uid('NTF'),
              userId: student.parentUserId,
              type: 'attendance',
              title: `Attendance Update — ${status === 'absent' ? 'Absent' : 'Late'}`,
              message,
              date: day,
              read: false,
            })
          }
        })

        set({
          attendance: { ...state.attendance, [day]: nextDayMap },
          notifications: [...newNotifications, ...state.notifications],
        })

        return { absent, late, present }
      },

      // -------------------------------------------------------------- fees
      recordFeePayment: (feeId, amount, mode, note) =>
        set((s) => {
          const fees = s.fees.map((f) => {
            if (f.id !== feeId) return f
            const payment = {
              id: uid('PAY'),
              amount,
              date: dateKey(),
              mode,
              receiptNo: `RCPT-${uid('').slice(-6)}`,
              note,
            }
            const amountPaid = Math.min(f.amountDue, f.amountPaid + amount)
            return { ...f, amountPaid, payments: [...f.payments, payment] }
          })
          return { fees }
        }),

      setFeeForStandard: (standard, amount) =>
        set((s) => {
          const thisMonth = monthKey()
          return {
            feeStructure: { ...s.feeStructure, [standard]: amount },
            fees: s.fees.map((f) => {
              const student = s.students.find((st) => st.id === f.studentId)
              if (!student) return f
              const std = Number(student.classId.slice(0, student.classId.length - 1))
              if (std !== standard) return f
              // Update the current month's pending dues so analytics stay in sync
              if (f.month !== thisMonth) return f
              if (f.amountPaid >= f.amountDue) return f
              return { ...f, amountDue: amount }
            }),
          }
        }),

      // ---------------------------------------------------------- homework
      addHomework: (input) => {
        const state = get()
        const hw: Homework = { id: uid('HW'), ...input }
        const roomStudents = state.students.filter((s) => s.classId === input.classId)
        const newNotifications: AppNotification[] = []
        roomStudents.forEach((student) => {
          newNotifications.push({
            id: uid('NTF'),
            userId: `USR-S${student.id.slice(3)}`,
            type: 'homework',
            title: `New Homework — ${input.subject}`,
            message: `New homework has been assigned in ${input.subject}. Please check the student dashboard.`,
            date: input.assignedDate,
            read: false,
          })
          newNotifications.push({
            id: uid('NTF'),
            userId: student.parentUserId,
            type: 'homework',
            title: `New Homework — ${input.subject}`,
            message: `New homework has been assigned to ${student.name} in ${input.subject}. Due ${formatDateLong(input.submissionDate)}.`,
            date: input.assignedDate,
            read: false,
          })
        })
        set({
          homework: [hw, ...state.homework],
          notifications: [...newNotifications, ...state.notifications],
        })
        return hw
      },

      deleteHomework: (id) =>
        set((s) => ({ homework: s.homework.filter((h) => h.id !== id) })),

      // ------------------------------------------------------- examinations
      addExam: (input) => {
        const exam: Exam = { id: uid('EXM'), ...input, published: false }
        set((s) => ({ exams: [exam, ...s.exams] }))
        return exam
      },

      updateExamMarks: (id, marks) =>
        set((s) => ({
          exams: s.exams.map((e) => (e.id === id ? { ...e, marks } : e)),
        })),

      publishExam: (id) => {
        const state = get()
        const exam = state.exams.find((e) => e.id === id)
        if (!exam) return
        const roomStudents = state.students.filter((s) => s.classId === exam.classId)
        const newNotifications: AppNotification[] = []
        roomStudents.forEach((student) => {
          newNotifications.push({
            id: uid('NTF'),
            userId: `USR-S${student.id.slice(3)}`,
            type: 'result',
            title: 'Test Results Published',
            message: `${exam.name} results for ${exam.subject} have been published. Please check your academic performance.`,
            date: exam.date,
            read: false,
          })
          newNotifications.push({
            id: uid('NTF'),
            userId: student.parentUserId,
            type: 'result',
            title: 'Test Results Published',
            message: `${exam.name} results for ${student.name} (${exam.subject}) have been published. Please check your child's academic performance.`,
            date: exam.date,
            read: false,
          })
        })
        set({
          exams: state.exams.map((e) => (e.id === id ? { ...e, published: true } : e)),
          notifications: [...newNotifications, ...state.notifications],
        })
      },

      // ------------------------------------------------------ announcements
      addAnnouncement: (input) => {
        const state = get()
        const ann: Announcement = { id: uid('ANN'), ...input, date: dateKey() }
        const recipients =
          input.audience === 'all'
            ? state.students
            : state.students.filter((s) => (input.audience as string[]).includes(s.classId))
        const newNotifications: AppNotification[] = []
        recipients.forEach((student) => {
          newNotifications.push({
            id: uid('NTF'),
            userId: student.parentUserId,
            type: 'announcement',
            title: `Notice: ${input.title}`,
            message: input.body,
            date: ann.date,
            read: false,
          })
        })
        set({
          announcements: [ann, ...state.announcements],
          notifications: [...newNotifications, ...state.notifications],
        })
        return ann
      },

      deleteAnnouncement: (id) =>
        set((s) => ({ announcements: s.announcements.filter((a) => a.id !== id) })),

      // ------------------------------------------------------ notifications
      addNotification: (userId, type, title, message) =>
        set((s) => ({
          notifications: [
            {
              id: uid('NTF'),
              userId,
              type,
              title,
              message,
              date: dateKey(),
              read: false,
            },
            ...s.notifications,
          ],
        })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),

      markAllNotificationsRead: (userId) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.userId === userId ? { ...n, read: true } : n,
          ),
        })),
    }),
    {
      name: 'sps-erp-store-v1',
      version: 1,
    },
  ),
)
