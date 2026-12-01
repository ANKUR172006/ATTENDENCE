import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  NotebookPen,
  TrendingUp,
  Users,
  Wallet,
  Bell,
  CalendarDays,
  UserCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '@/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export const NAVIGATION: Record<Role, NavGroup[]> = {
  principal: [
    {
      title: 'Overview',
      items: [
        { to: '/principal', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/principal/attendance', label: 'Attendance', icon: CalendarCheck },
        { to: '/principal/reports', label: 'Reports', icon: FileSpreadsheet },
      ],
    },
    {
      title: 'People',
      items: [
        { to: '/principal/students', label: 'Students', icon: Users },
        { to: '/principal/teachers', label: 'Teachers', icon: GraduationCap },
      ],
    },
    {
      title: 'Finance & Academics',
      items: [
        { to: '/principal/fees', label: 'Fee Management', icon: Wallet },
        { to: '/principal/academics', label: 'Academics', icon: TrendingUp },
        { to: '/principal/announcements', label: 'Announcements', icon: Megaphone },
      ],
    },
  ],
  teacher: [
    {
      title: 'My Work',
      items: [
        { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/teacher/attendance', label: 'Mark Attendance', icon: UserCheck },
        { to: '/teacher/homework', label: 'Homework', icon: NotebookPen },
        { to: '/teacher/exams', label: 'Tests & Marks', icon: ClipboardList },
      ],
    },
    {
      title: 'Students',
      items: [
        { to: '/teacher/students', label: 'My Students', icon: Users },
        { to: '/teacher/performance', label: 'Performance', icon: TrendingUp },
      ],
    },
  ],
  parent: [
    {
      title: 'My Child',
      items: [
        { to: '/parent', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/parent/attendance', label: 'Attendance', icon: CalendarCheck },
        { to: '/parent/fees', label: 'Fee Status', icon: Wallet },
        { to: '/parent/results', label: 'Test Results', icon: GraduationCap },
        { to: '/parent/homework', label: 'Homework', icon: NotebookPen },
      ],
    },
    {
      title: 'Updates',
      items: [{ to: '/parent/notifications', label: 'Notifications', icon: Bell }],
    },
  ],
  student: [
    {
      title: 'My Space',
      items: [
        { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/student/attendance', label: 'My Attendance', icon: CalendarCheck },
        { to: '/student/homework', label: 'Homework', icon: NotebookPen },
        { to: '/student/results', label: 'My Results', icon: GraduationCap },
        { to: '/student/timetable', label: 'Timetable', icon: CalendarDays },
      ],
    },
    {
      title: 'School',
      items: [{ to: '/student/announcements', label: 'Announcements', icon: BookOpen }],
    },
  ],
}

export const ROLE_LABEL: Record<Role, string> = {
  principal: 'Principal / Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
}
