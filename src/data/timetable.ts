import { SUBJECTS_BY_STANDARD } from './school'

export interface Period {
  period: number
  time: string
  subject: string
}

export const PERIOD_TIMES = [
  '08:00 - 08:45',
  '08:45 - 09:30',
  '09:30 - 10:15',
  '10:15 - 10:35',
  '10:35 - 11:20',
  '11:20 - 12:05',
  '12:05 - 12:50',
  '12:50 - 13:35',
]

export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/**
 * Builds a stable weekly timetable for a standard.
 * Period 4 is the short break and is intentionally left free.
 */
export function buildTimetable(standard: number): Record<string, (string | null)[]> {
  const subjects = SUBJECTS_BY_STANDARD[standard] ?? SUBJECTS_BY_STANDARD[6]
  const table: Record<string, (string | null)[]> = {}
  WEEK_DAYS.forEach((day, dayIdx) => {
    const row: (string | null)[] = []
    for (let p = 0; p < PERIOD_TIMES.length; p++) {
      if (p === 3) {
        row.push(null) // break
        continue
      }
      row.push(subjects[(dayIdx * 3 + p) % subjects.length])
    }
    table[day] = row
  })
  return table
}
