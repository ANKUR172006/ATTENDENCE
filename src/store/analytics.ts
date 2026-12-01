import type {
  AttendanceMap,
  AttendanceStatus,
  ClassRoom,
  Exam,
  FeeRecord,
  Student,
  Teacher,
} from '@/types'
import { feeStatusOf } from './useStore'
import { dateKey, monthKey } from '@/utils/date'
import { gradeFor } from '@/utils/format'

export interface AttendanceStat {
  present: number
  absent: number
  late: number
  marked: number
  percent: number
}

export function emptyStat(): AttendanceStat {
  return { present: 0, absent: 0, late: 0, marked: 0, percent: 0 }
}

function summarize(statuses: (AttendanceStatus | undefined)[]): AttendanceStat {
  const stat = emptyStat()
  statuses.forEach((s) => {
    if (!s) return
    stat.marked++
    if (s === 'present') stat.present++
    else if (s === 'absent') stat.absent++
    else stat.late++
  })
  stat.percent = stat.marked ? ((stat.present + stat.late) / stat.marked) * 100 : 0
  return stat
}

/** Attendance summary for a single day, optionally limited to a set of students. */
export function attendanceForDay(
  attendance: AttendanceMap,
  day: string,
  studentIds?: string[],
): AttendanceStat {
  const dayMap = attendance[day] ?? {}
  const ids = studentIds ?? Object.keys(dayMap)
  return summarize(ids.map((id) => dayMap[id]))
}

/** Attendance summary for one student across several days. */
export function studentAttendanceStats(
  attendance: AttendanceMap,
  studentId: string,
  days: string[],
): AttendanceStat {
  return summarize(days.map((d) => attendance[d]?.[studentId]))
}

export function attendanceForStudentsOnDay(
  attendance: AttendanceMap,
  day: string,
  studentIds: string[],
): AttendanceStat {
  return summarize(studentIds.map((id) => attendance[day]?.[id]))
}

/** Percentage per day for a set of students — used by the trend charts. */
export function trendByDay(
  attendance: AttendanceMap,
  days: string[],
  studentIds?: string[],
) {
  return days.map((day) => {
    const stat = attendanceForDay(attendance, day, studentIds)
    return {
      day,
      label: day.slice(8) + '/' + day.slice(5, 7),
      present: stat.present,
      absent: stat.absent,
      late: stat.late,
      percent: Number(stat.percent.toFixed(1)),
    }
  })
}

/** Average attendance percentage per calendar month. */
export function trendByMonth(
  attendance: AttendanceMap,
  months: string[],
  studentIds?: string[],
) {
  return months.map((month) => {
    const days = Object.keys(attendance).filter((d) => d.startsWith(month))
    let totalPercent = 0
    let present = 0
    let absent = 0
    days.forEach((d) => {
      const stat = attendanceForDay(attendance, d, studentIds)
      totalPercent += stat.percent
      present += stat.present
      absent += stat.absent
    })
    return {
      month,
      percent: days.length ? Number((totalPercent / days.length).toFixed(1)) : 0,
      present,
      absent,
    }
  })
}

export interface FeeSummary {
  expected: number
  collected: number
  pending: number
  paidCount: number
  partialCount: number
  pendingCount: number
  overdueCount: number
  total: number
  collectionRate: number
}

export function feeSummaryForMonth(fees: FeeRecord[], month: string): FeeSummary {
  const records = fees.filter((f) => f.month === month)
  return summarizeFees(records)
}

export function summarizeFees(records: FeeRecord[]): FeeSummary {
  const summary: FeeSummary = {
    expected: 0,
    collected: 0,
    pending: 0,
    paidCount: 0,
    partialCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    total: records.length,
    collectionRate: 0,
  }
  records.forEach((f) => {
    summary.expected += f.amountDue
    summary.collected += f.amountPaid
    summary.pending += Math.max(0, f.amountDue - f.amountPaid)
    const status = feeStatusOf(f)
    if (status === 'paid') summary.paidCount++
    else if (status === 'partial') summary.partialCount++
    else if (status === 'pending') summary.pendingCount++
    else summary.overdueCount++
  })
  summary.collectionRate = summary.expected
    ? (summary.collected / summary.expected) * 100
    : 0
  return summary
}

export function studentFeeRecords(fees: FeeRecord[], studentId: string): FeeRecord[] {
  return fees
    .filter((f) => f.studentId === studentId)
    .sort((a, b) => b.month.localeCompare(a.month))
}

export interface ExamScore {
  exam: Exam
  marks: number
  maxMarks: number
  percent: number
  grade: string
}

export function examScoresForStudent(
  exams: Exam[],
  studentId: string,
  publishedOnly = true,
): ExamScore[] {
  const out: ExamScore[] = []
  exams.forEach((exam) => {
    if (publishedOnly && !exam.published) return
    const entry = exam.marks.find((m) => m.studentId === studentId)
    if (!entry) return
    out.push({
      exam,
      marks: entry.marks,
      maxMarks: exam.maxMarks,
      percent: exam.maxMarks ? (entry.marks / exam.maxMarks) * 100 : 0,
      grade: entry.grade,
    })
  })
  return out.sort((a, b) => a.exam.date.localeCompare(b.exam.date))
}

/** Average percentage per subject for a student (published exams only). */
export function subjectPerformance(
  exams: Exam[],
  studentId: string,
): { subject: string; percent: number; grade: string; tests: number }[] {
  const scores = examScoresForStudent(exams, studentId)
  const map = new Map<string, { total: number; count: number }>()
  scores.forEach((s) => {
    const cur = map.get(s.exam.subject) ?? { total: 0, count: 0 }
    cur.total += s.percent
    cur.count += 1
    map.set(s.exam.subject, cur)
  })
  return Array.from(map.entries()).map(([subject, v]) => {
    const percent = v.total / v.count
    return { subject, percent: Number(percent.toFixed(1)), grade: gradeFor(percent), tests: v.count }
  })
}

export function classPerformance(exams: Exam[], studentIds: string[]): number {
  let total = 0
  let count = 0
  exams.forEach((exam) => {
    exam.marks.forEach((m) => {
      if (!studentIds.includes(m.studentId)) return
      total += (m.marks / exam.maxMarks) * 100
      count++
    })
  })
  return count ? Number((total / count).toFixed(1)) : 0
}

export function studentAveragePercent(exams: Exam[], studentId: string): number {
  const scores = examScoresForStudent(exams, studentId)
  if (!scores.length) return 0
  return Number(
    (scores.reduce((sum, s) => sum + s.percent, 0) / scores.length).toFixed(1),
  )
}

export interface RankedStudent {
  student: Student
  percent: number
  grade: string
}

export function rankStudents(
  students: Student[],
  exams: Exam[],
  classId?: string,
): RankedStudent[] {
  const pool = classId ? students.filter((s) => s.classId === classId) : students
  return pool
    .map((student) => {
      const percent = studentAveragePercent(exams, student.id)
      return { student, percent, grade: gradeFor(percent) }
    })
    .filter((r) => r.percent > 0)
    .sort((a, b) => b.percent - a.percent)
}

// --------------------------------------------------------------- lookups
export const findStudent = (students: Student[], id: string) =>
  students.find((s) => s.id === id)
export const findClass = (classes: ClassRoom[], id: string) =>
  classes.find((c) => c.id === id)
export const findTeacher = (teachers: Teacher[], id: string) =>
  teachers.find((t) => t.id === id)

export function classLabelOf(classes: ClassRoom[], classId: string): string {
  const room = findClass(classes, classId)
  return room ? `Class ${room.standard}-${room.section}` : classId
}

export { dateKey, monthKey }
