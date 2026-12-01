// ---------------------------------------------------------------------------
// Saraswati Public School — Core domain types
// ---------------------------------------------------------------------------

export type Role = 'principal' | 'teacher' | 'student' | 'parent'

export type AttendanceStatus = 'present' | 'absent' | 'late'

export type FeeStatus = 'paid' | 'partial' | 'pending' | 'overdue'

export type Gender = 'Male' | 'Female'

export interface User {
  id: string
  name: string
  email: string
  /** Demo-only plain text password. Never do this in production. */
  password: string
  role: Role
  /** Links the account to a student / teacher record. */
  linkedId?: string
  phone?: string
}

export interface ClassRoom {
  id: string // e.g. "6A"
  name: string // e.g. "Class 6"
  standard: number // 6
  section: string // "A"
  classTeacherId: string
  subjects: string[]
}

export interface Student {
  id: string
  name: string
  admissionNo: string
  rollNo: string
  classId: string // ClassRoom.id
  gender: Gender
  dob: string // ISO date
  bloodGroup: string
  address: string
  parentName: string
  parentPhone: string
  parentEmail: string
  parentUserId: string
  admissionDate: string
  status: 'active' | 'inactive'
}

export interface Teacher {
  id: string
  name: string
  email: string
  phone: string
  designation: string
  subjects: string[]
  classIds: string[]
  joinDate: string
  qualification: string
}

/** attendance[dateKey][studentId] = status */
export type AttendanceMap = Record<string, Record<string, AttendanceStatus>>

export interface PaymentEntry {
  id: string
  amount: number
  date: string
  mode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque'
  receiptNo: string
  note?: string
}

export interface FeeRecord {
  id: string
  studentId: string
  month: string // "YYYY-MM"
  amountDue: number
  amountPaid: number
  dueDate: string
  payments: PaymentEntry[]
}

export interface Homework {
  id: string
  classId: string
  subject: string
  title: string
  description: string
  assignedDate: string
  submissionDate: string
  teacherId: string
}

export interface MarkEntry {
  studentId: string
  marks: number
  grade: string
  remark: string
}

export interface Exam {
  id: string
  name: string
  classId: string
  subject: string
  maxMarks: number
  date: string
  teacherId: string
  marks: MarkEntry[]
  published: boolean
}

export interface Announcement {
  id: string
  title: string
  body: string
  /** "all" broadcasts to every role, otherwise a list of classIds. */
  audience: 'all' | string[]
  category: 'General' | 'Exam' | 'Holiday' | 'Event' | 'Urgent'
  date: string
  authorId: string
}

export type NotificationType =
  | 'attendance'
  | 'fee'
  | 'homework'
  | 'result'
  | 'announcement'

export interface AppNotification {
  id: string
  /** Recipient user id. */
  userId: string
  type: NotificationType
  title: string
  message: string
  date: string
  read: boolean
}

export interface Session {
  userId: string
  loginAt: string
}
