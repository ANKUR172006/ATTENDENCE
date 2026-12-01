import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { ToastProvider } from '@/components/ui/Toast'
import { useCurrentUser } from '@/hooks/useAuth'
import type { Role } from '@/types'

import Login from '@/pages/Login'
import NotFound from '@/pages/NotFound'

import PrincipalDashboard from '@/pages/principal/Dashboard'
import PrincipalAttendance from '@/pages/principal/Attendance'
import PrincipalStudents from '@/pages/principal/Students'
import PrincipalTeachers from '@/pages/principal/Teachers'
import PrincipalFees from '@/pages/principal/Fees'
import PrincipalAcademics from '@/pages/principal/Academics'
import PrincipalAnnouncements from '@/pages/principal/Announcements'
import PrincipalReports from '@/pages/principal/Reports'

import TeacherDashboard from '@/pages/teacher/Dashboard'
import TeacherAttendance from '@/pages/teacher/Attendance'
import TeacherHomework from '@/pages/teacher/Homework'
import TeacherExams from '@/pages/teacher/Exams'
import TeacherStudents from '@/pages/teacher/Students'
import TeacherPerformance from '@/pages/teacher/Performance'

import ParentDashboard from '@/pages/parent/Dashboard'
import ParentAttendance from '@/pages/parent/Attendance'
import ParentFees from '@/pages/parent/Fees'
import ParentResults from '@/pages/parent/Results'
import ParentHomework from '@/pages/parent/Homework'
import ParentNotifications from '@/pages/parent/Notifications'

import StudentDashboard from '@/pages/student/Dashboard'
import StudentAttendance from '@/pages/student/Attendance'
import StudentHomework from '@/pages/student/Homework'
import StudentResults from '@/pages/student/Results'
import StudentTimetable from '@/pages/student/Timetable'
import StudentAnnouncements from '@/pages/student/Announcements'

export const HOME_BY_ROLE: Record<Role, string> = {
  principal: '/principal',
  teacher: '/teacher',
  parent: '/parent',
  student: '/student',
}

function RequireRole({ role }: { role: Role }) {
  const user = useCurrentUser()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  return <Outlet />
}

function RootRedirect() {
  const user = useCurrentUser()
  return <Navigate to={user ? HOME_BY_ROLE[user.role] : '/login'} replace />
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />

        <Route element={<RequireRole role="principal" />}>
          <Route element={<DashboardLayout />}>
            <Route path="/principal" element={<PrincipalDashboard />} />
            <Route path="/principal/attendance" element={<PrincipalAttendance />} />
            <Route path="/principal/students" element={<PrincipalStudents />} />
            <Route path="/principal/teachers" element={<PrincipalTeachers />} />
            <Route path="/principal/fees" element={<PrincipalFees />} />
            <Route path="/principal/academics" element={<PrincipalAcademics />} />
            <Route path="/principal/announcements" element={<PrincipalAnnouncements />} />
            <Route path="/principal/reports" element={<PrincipalReports />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="teacher" />}>
          <Route element={<DashboardLayout />}>
            <Route path="/teacher" element={<TeacherDashboard />} />
            <Route path="/teacher/attendance" element={<TeacherAttendance />} />
            <Route path="/teacher/homework" element={<TeacherHomework />} />
            <Route path="/teacher/exams" element={<TeacherExams />} />
            <Route path="/teacher/students" element={<TeacherStudents />} />
            <Route path="/teacher/performance" element={<TeacherPerformance />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="parent" />}>
          <Route element={<DashboardLayout />}>
            <Route path="/parent" element={<ParentDashboard />} />
            <Route path="/parent/attendance" element={<ParentAttendance />} />
            <Route path="/parent/fees" element={<ParentFees />} />
            <Route path="/parent/results" element={<ParentResults />} />
            <Route path="/parent/homework" element={<ParentHomework />} />
            <Route path="/parent/notifications" element={<ParentNotifications />} />
          </Route>
        </Route>

        <Route element={<RequireRole role="student" />}>
          <Route element={<DashboardLayout />}>
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/attendance" element={<StudentAttendance />} />
            <Route path="/student/homework" element={<StudentHomework />} />
            <Route path="/student/results" element={<StudentResults />} />
            <Route path="/student/timetable" element={<StudentTimetable />} />
            <Route path="/student/announcements" element={<StudentAnnouncements />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </ToastProvider>
  )
}
