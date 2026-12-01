import { useStore } from '@/store/useStore'
import type { Student, Teacher, User } from '@/types'

export function useCurrentUser(): User | null {
  const currentUserId = useStore((s) => s.currentUserId)
  const users = useStore((s) => s.users)
  if (!currentUserId) return null
  return users.find((u) => u.id === currentUserId) ?? null
}

/** The student record linked to the signed-in student / parent account. */
export function useLinkedStudent(): Student | null {
  const user = useCurrentUser()
  const students = useStore((s) => s.students)
  if (!user?.linkedId) return null
  if (user.role === 'student' || user.role === 'parent') {
    return students.find((s) => s.id === user.linkedId) ?? null
  }
  return null
}

/** The teacher record linked to the signed-in teacher account. */
export function useLinkedTeacher(): Teacher | null {
  const user = useCurrentUser()
  const teachers = useStore((s) => s.teachers)
  if (user?.role !== 'teacher' || !user.linkedId) return null
  return teachers.find((t) => t.id === user.linkedId) ?? null
}

export function useUnreadCount(): number {
  const currentUserId = useStore((s) => s.currentUserId)
  const notifications = useStore((s) => s.notifications)
  if (!currentUserId) return 0
  return notifications.filter((n) => n.userId === currentUserId && !n.read).length
}
