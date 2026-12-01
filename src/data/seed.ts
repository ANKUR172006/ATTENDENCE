import type {
  Announcement,
  AppNotification,
  AttendanceMap,
  AttendanceStatus,
  ClassRoom,
  Exam,
  FeeRecord,
  Homework,
  Student,
  Teacher,
  User,
} from '@/types'
import {
  BLOOD_GROUPS,
  FEMALE_FIRST,
  MALE_FIRST,
  PARENT_FEMALE,
  PARENT_MALE,
  SURNAMES,
  VILLAGES,
} from './names'
import {
  FEE_BY_STANDARD,
  SCHOOL,
  SECTIONS,
  STANDARDS,
  SUBJECTS_BY_STANDARD,
} from './school'
import {
  addDays,
  addMonths,
  dateKey,
  formatDateLong,
  isSunday,
  lastMonths,
  monthKey,
  monthLabelLong,
  parseKey,
} from '@/utils/date'
import { gradeFor, gradeRemark } from '@/utils/format'

// ---------------------------------------------------------------------------
// Deterministic PRNG so the demo dataset is identical on every load.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rng = mulberry32(20261202)
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]
const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

export interface SeedData {
  users: User[]
  teachers: Teacher[]
  classes: ClassRoom[]
  students: Student[]
  attendance: AttendanceMap
  fees: FeeRecord[]
  homework: Homework[]
  exams: Exam[]
  announcements: Announcement[]
  notifications: AppNotification[]
}

export const DEMO_PASSWORD = 'demo123'

export const TEACHER_SPECS = [
  { name: 'Sunita Sharma', subject: 'Mathematics', designation: 'PGT Mathematics', qualification: 'M.Sc. (Maths), B.Ed.' },
  { name: 'Rajesh Kumar', subject: 'Science', designation: 'PGT Science', qualification: 'M.Sc. (Physics), B.Ed.' },
  { name: 'Anita Verma', subject: 'English', designation: 'PGT English', qualification: 'M.A. (English), B.Ed.' },
  { name: 'Mohan Lal Yadav', subject: 'Social Science', designation: 'TGT Social Science', qualification: 'M.A. (History), B.Ed.' },
  { name: 'Priya Singh', subject: 'Hindi', designation: 'TGT Hindi', qualification: 'M.A. (Hindi), B.Ed.' },
]

export function createSeedData(): SeedData {
  const now = new Date()
  const users: User[] = []
  const teachers: Teacher[] = []
  const classes: ClassRoom[] = []
  const students: Student[] = []

  // ----- Principal -----------------------------------------------------------
  users.push({
    id: 'USR-P1',
    name: SCHOOL.principalName,
    email: 'principal@saraswati.edu',
    password: DEMO_PASSWORD,
    role: 'principal',
    phone: '+91 98123 45678',
  })

  // ----- Teachers ------------------------------------------------------------
  TEACHER_SPECS.forEach((spec, i) => {
    const id = `TCH${i + 1}`
    const email = `${spec.name.toLowerCase().replace(/[^a-z]+/g, '.')}@saraswati.edu`
    teachers.push({
      id,
      name: spec.name,
      email,
      phone: `+91 9${int(10000000, 99999999)}`,
      designation: spec.designation,
      subjects: [spec.subject],
      classIds: [],
      joinDate: dateKey(new Date(2015 + i, int(0, 6), int(1, 27))),
      qualification: spec.qualification,
    })
    users.push({
      id: `USR-T${i + 1}`,
      name: spec.name,
      email,
      password: DEMO_PASSWORD,
      role: 'teacher',
      linkedId: id,
      phone: teachers[i].phone,
    })
  })

  // ----- Classes (5 standards x 2 sections) ----------------------------------
  STANDARDS.forEach((standard) => {
    SECTIONS.forEach((section, sIdx) => {
      const id = `${standard}${section}`
      const teacher = teachers[(standard - 6 + sIdx) % teachers.length]
      classes.push({
        id,
        name: `Class ${standard}`,
        standard,
        section,
        classTeacherId: teacher.id,
        subjects: SUBJECTS_BY_STANDARD[standard],
      })
      teacher.classIds.push(id)
    })
  })

  // ----- Students (5 in section A, 4 in section B => 9 per class) ------------
  let studentSeq = 0
  classes.forEach((room) => {
    const count = room.section === 'A' ? 5 : 4
    for (let r = 1; r <= count; r++) {
      studentSeq++
      const gender = rng() > 0.5 ? 'Male' : 'Female'
      const first = gender === 'Male' ? pick(MALE_FIRST) : pick(FEMALE_FIRST)
      const surname = pick(SURNAMES)
      const name = `${first} ${surname}`
      const admissionNo = `SPS/${2018 + (room.standard - 6)}/${String(studentSeq).padStart(3, '0')}`
      const studentId = `STU${String(studentSeq).padStart(3, '0')}`
      const parentUserId = `USR-PA${String(studentSeq).padStart(3, '0')}`
      const parentFirst = gender === 'Male' ? pick(PARENT_MALE) : pick(PARENT_FEMALE)
      const parentName = `${parentFirst} ${surname}`
      const phone = `9${int(100000000, 999999999)}`
      const birthYear = now.getFullYear() - (room.standard + 5)
      const studentEmail = `${first.toLowerCase()}.${studentId.toLowerCase()}@saraswati.edu`
      const parentEmail = `${surname.toLowerCase()}.${parentUserId.toLowerCase()}@gmail.com`

      students.push({
        id: studentId,
        name,
        admissionNo,
        rollNo: String(r),
        classId: room.id,
        gender,
        dob: dateKey(new Date(birthYear, int(0, 11), int(1, 27))),
        bloodGroup: pick(BLOOD_GROUPS),
        address: pick(VILLAGES),
        parentName,
        parentPhone: `+91 ${phone}`,
        parentEmail,
        parentUserId,
        admissionDate: dateKey(new Date(2018 + (room.standard - 6), 3, int(1, 20))),
        status: 'active',
      })

      users.push({
        id: `USR-S${String(studentSeq).padStart(3, '0')}`,
        name,
        email: studentEmail,
        password: DEMO_PASSWORD,
        role: 'student',
        linkedId: studentId,
      })
      users.push({
        id: parentUserId,
        name: parentName,
        email: parentEmail,
        password: DEMO_PASSWORD,
        role: 'parent',
        linkedId: studentId,
        phone: `+91 ${phone}`,
      })
    }
  })

  // ----- Attendance (last 70 days + today, Sundays off) ----------------------
  const attendance: AttendanceMap = {}
  const dayList: string[] = []
  for (let i = 69; i >= 0; i--) {
    const d = addDays(now, -i)
    if (i === 0 || !isSunday(d)) dayList.push(dateKey(d))
  }

  // some students are habitual absentees -> stable bias
  const bias: Record<string, number> = {}
  students.forEach((s) => {
    bias[s.id] = rng() > 0.82 ? 0.07 : rng() > 0.6 ? 0.02 : 0
  })

  dayList.forEach((day) => {
    const dayMap: Record<string, AttendanceStatus> = {}
    students.forEach((s) => {
      const r = rng()
      const presentThreshold = 0.92 + bias[s.id]
      if (r > presentThreshold) dayMap[s.id] = 'absent'
      else if (r > presentThreshold - 0.03) dayMap[s.id] = 'late'
      else dayMap[s.id] = 'present'
    })
    attendance[day] = dayMap
  })

  // ----- Fees (last 4 months, current month partly settled) ------------------
  const fees: FeeRecord[] = []
  const months = lastMonths(4, now)
  const currentMonth = monthKey(now)
  let feeSeq = 0
  students.forEach((s) => {
    const standard = Number(s.classId.slice(0, s.classId.length - 1))
    const amount = FEE_BY_STANDARD[standard]
    months.forEach((month) => {
      feeSeq++
      const isCurrent = month === currentMonth
      const dueDate = dateKey(new Date(Number(month.split('-')[0]), Number(month.split('-')[1]) - 1, 10))
      const roll = rng()
      let paid = 0
      if (!isCurrent) {
        if (roll > 0.12) paid = amount
        else if (roll > 0.06) paid = Math.round(amount / 2)
        else paid = 0
      } else {
        if (roll > 0.55) paid = amount
        else if (roll > 0.35) paid = Math.round(amount * 0.5)
        else paid = 0
      }
      const payments = []
      if (paid > 0) {
        payments.push({
          id: `PAY${feeSeq}`,
          amount: paid,
          date: dateKey(addDays(parseKey(dueDate), int(-9, 4))),
          mode: pick(['Cash', 'UPI', 'Bank Transfer', 'Cheque'] as const),
          receiptNo: `RCPT-${String(feeSeq).padStart(4, '0')}`,
        })
      }
      fees.push({
        id: `FEE${String(feeSeq).padStart(4, '0')}`,
        studentId: s.id,
        month,
        amountDue: amount,
        amountPaid: paid,
        dueDate,
        payments,
      })
    })
  })

  // ----- Homework ------------------------------------------------------------
  const homework: Homework[] = []
  let hwSeq = 0
  classes.forEach((room) => {
    const subjects = room.subjects.slice(0, 4)
    subjects.forEach((subject, idx) => {
      hwSeq++
      const assigned = addDays(now, -(8 - idx * 2))
      homework.push({
        id: `HW${String(hwSeq).padStart(3, '0')}`,
        classId: room.id,
        subject,
        title: `${subject} — Chapter practise work`,
        description:
          `Complete the exercises from the current chapter of ${subject}. ` +
          `Write answers neatly in the notebook and revise for the upcoming monthly test.`,
        assignedDate: dateKey(assigned),
        submissionDate: dateKey(addDays(assigned, 4)),
        teacherId: room.classTeacherId,
      })
    })
  })

  // ----- Exams (monthly tests) ----------------------------------------------
  const exams: Exam[] = []
  let exSeq = 0
  const ability: Record<string, number> = {}
  students.forEach((s) => {
    ability[s.id] = 0.52 + rng() * 0.45
  })
  const prevMonth = monthKey(addMonths(now, -1))
  const examMonths: { key: string; published: boolean }[] = [
    { key: prevMonth, published: true },
    { key: currentMonth, published: false },
  ]
  classes.forEach((room) => {
    room.subjects.forEach((subject) => {
      examMonths.forEach(({ key, published }) => {
        exSeq++
        const maxMarks = 50
        const examDate = dateKey(new Date(Number(key.split('-')[0]), Number(key.split('-')[1]) - 1, 24))
        const roomStudents = students.filter((s) => s.classId === room.id)
        const marks = roomStudents.map((s) => {
          const noise = (rng() - 0.5) * 0.18
          const ratio = Math.min(1, Math.max(0.25, ability[s.id] + noise))
          const obtained = Math.round(maxMarks * ratio)
          const percent = (obtained / maxMarks) * 100
          return {
            studentId: s.id,
            marks: obtained,
            grade: gradeFor(percent),
            remark: gradeRemark(percent),
          }
        })
        exams.push({
          id: `EXM${String(exSeq).padStart(3, '0')}`,
          name: `Monthly Test — ${monthLabelLong(key)}`,
          classId: room.id,
          subject,
          maxMarks,
          date: examDate,
          teacherId: room.classTeacherId,
          marks,
          published,
        })
      })
    })
  })

  // ----- Announcements -------------------------------------------------------
  const announcements: Announcement[] = [
    {
      id: 'ANN1',
      title: 'Annual Sports Day — 18 December',
      body: 'The Annual Sports Day of Saraswati Public School will be held on 18 December at the school ground. All students must report in sports uniform by 8:00 AM. Parents are cordially invited.',
      audience: 'all',
      category: 'Event',
      date: dateKey(addDays(now, -2)),
      authorId: 'USR-P1',
    },
    {
      id: 'ANN2',
      title: 'Half-Yearly Examination Schedule Released',
      body: 'The date sheet for the Half-Yearly Examination has been uploaded. Students of Classes 6 to 10 should collect the printed schedule from their class teachers.',
      audience: 'all',
      category: 'Exam',
      date: dateKey(addDays(now, -5)),
      authorId: 'USR-P1',
    },
    {
      id: 'ANN3',
      title: 'Winter Uniform Compulsory',
      body: 'With the onset of winter, wearing the navy blue blazer and school tie is compulsory for all students from 1 December onwards.',
      audience: 'all',
      category: 'General',
      date: dateKey(addDays(now, -9)),
      authorId: 'USR-P1',
    },
    {
      id: 'ANN4',
      title: 'Class 10 Pre-Board Preparation Camp',
      body: 'A special preparation camp for Class 10 students will start every Saturday from 9:00 AM to 12:00 noon. Attendance is compulsory for all Class 10 students.',
      audience: ['10A', '10B'],
      category: 'Urgent',
      date: dateKey(addDays(now, -3)),
      authorId: 'USR-T5',
    },
    {
      id: 'ANN5',
      title: 'Parent-Teacher Meeting — 14 December',
      body: 'A Parent-Teacher Meeting is scheduled on 14 December from 9:00 AM to 1:00 PM. Parents are requested to meet the class teachers to discuss their ward\'s progress.',
      audience: 'all',
      category: 'Event',
      date: dateKey(addDays(now, -1)),
      authorId: 'USR-P1',
    },
    {
      id: 'ANN6',
      title: 'Science Exhibition Registrations Open',
      body: 'Students interested in participating in the district-level Science Exhibition must register with Mrs. Rajesh Kumar before 20 December.',
      audience: ['9A', '9B', '10A', '10B'],
      category: 'Event',
      date: dateKey(addDays(now, -6)),
      authorId: 'USR-T2',
    },
  ]

  // ----- Notifications (generated from the events above) ---------------------
  const notifications: AppNotification[] = []
  let ntSeq = 0
  const push = (
    userId: string,
    type: AppNotification['type'],
    title: string,
    message: string,
    date: string,
  ) => {
    ntSeq++
    notifications.push({
      id: `NTF${String(ntSeq).padStart(4, '0')}`,
      userId,
      type,
      title,
      message,
      date,
      read: false,
    })
  }

  const parentUserFor = (studentId: string) =>
    students.find((s) => s.id === studentId)?.parentUserId
  const studentUserFor = (studentId: string) => `USR-S${studentId.slice(3)}`
  const roomLabel = (classId: string) => {
    const standard = classId.slice(0, classId.length - 1)
    return `Class ${standard}-${classId.slice(-1)}`
  }

  // Recent attendance notifications (last 4 school days)
  const recentDays = dayList.slice(-4)
  recentDays.forEach((day) => {
    students.forEach((s) => {
      const status = attendance[day]?.[s.id]
      if (!status || status === 'present') return
      const parent = parentUserFor(s.id)
      const label = status === 'absent' ? 'ABSENT' : 'LATE'
      const msg =
        status === 'absent'
          ? `Dear Parent, your child ${s.name} of ${roomLabel(s.classId)} has been marked ABSENT today (${formatDateLong(day)}) at Saraswati Public School, Chimnawas.`
          : `Dear Parent, your child ${s.name} of ${roomLabel(s.classId)} arrived LATE to school today (${formatDateLong(day)}).`
      if (parent) push(parent, 'attendance', `Attendance Update — ${status === 'absent' ? 'Absent' : 'Late'}`, msg, day)
      push(studentUserFor(s.id), 'attendance', `You were marked ${label.toLowerCase()}`, `You were marked ${label} on ${formatDateLong(day)}.`, day)
    })
  })

  // Fee reminders for the current month
  fees
    .filter((f) => f.month === currentMonth && f.amountPaid < f.amountDue)
    .forEach((f) => {
      const s = students.find((x) => x.id === f.studentId)
      const parent = parentUserFor(f.studentId)
      if (!s || !parent) return
      push(
        parent,
        'fee',
        'Fee Payment Reminder',
        `Dear Parent, the monthly fee for ${s.name} (${monthLabelLong(f.month)}) is ₹${(f.amountDue - f.amountPaid).toLocaleString('en-IN')} pending. Please check your fee dashboard.`,
        dateKey(addDays(now, -1)),
      )
    })

  // Homework notifications (latest assignment per class)
  classes.forEach((room) => {
    const latest = homework.filter((h) => h.classId === room.id).slice(-1)[0]
    if (!latest) return
    students
      .filter((s) => s.classId === room.id)
      .forEach((s) => {
        push(
          studentUserFor(s.id),
          'homework',
          `New Homework — ${latest.subject}`,
          `New homework has been assigned in ${latest.subject}. Please check the student dashboard.`,
          latest.assignedDate,
        )
        const parent = parentUserFor(s.id)
        if (parent)
          push(
            parent,
            'homework',
            `New Homework — ${latest.subject}`,
            `New homework has been assigned to ${s.name} in ${latest.subject}. Due ${formatDateLong(latest.submissionDate)}.`,
            latest.assignedDate,
          )
      })
  })

  // Result notifications (previous month published exams, one per class)
  classes.forEach((room) => {
    const exam = exams.find((e) => e.classId === room.id && e.published)
    if (!exam) return
    students
      .filter((s) => s.classId === room.id)
      .forEach((s) => {
        push(
          studentUserFor(s.id),
          'result',
          'Test Results Published',
          `Monthly test results for ${roomLabel(room.id)} have been published. Please check your academic performance.`,
          exam.date,
        )
        const parent = parentUserFor(s.id)
        if (parent)
          push(
            parent,
            'result',
            'Test Results Published',
            `Monthly test results for ${s.name} have been published. Please check your child's academic performance.`,
            exam.date,
          )
      })
  })

  // Announcement notifications (3 most recent, to parents)
  announcements
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .forEach((a) => {
      students.forEach((s) => {
        if (a.audience !== 'all' && !a.audience.includes(s.classId)) return
        const parent = parentUserFor(s.id)
        if (parent) push(parent, 'announcement', `Notice: ${a.title}`, a.body, a.date)
      })
    })

  notifications.sort((a, b) => b.date.localeCompare(a.date))

  return {
    users,
    teachers,
    classes,
    students,
    attendance,
    fees,
    homework,
    exams,
    announcements,
    notifications,
  }
}
