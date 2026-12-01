// Date helpers — the app always works relative to the real current date.

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Local date as "YYYY-MM-DD" (no timezone shifting). */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Local month as "YYYY-MM". */
export function monthKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + days)
  return copy
}

export function addMonths(d: Date, months: number): Date {
  const copy = new Date(d)
  copy.setMonth(copy.getMonth() + months)
  return copy
}

export function isSunday(d: Date): boolean {
  return d.getDay() === 0
}

/** dd/mm/yyyy — Indian format. */
export function formatDate(key: string | Date): string {
  const d = typeof key === 'string' ? parseKey(key) : key
  return `${String(d.getDate()).padStart(2, '0')}/${String(
    d.getMonth() + 1,
  ).padStart(2, '0')}/${d.getFullYear()}`
}

/** 02 Dec 2026 */
export function formatDateLong(key: string | Date): string {
  const d = typeof key === 'string' ? parseKey(key) : key
  return `${String(d.getDate()).padStart(2, '0')} ${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`
}

export function formatDateFull(key: string | Date): string {
  const d = typeof key === 'string' ? parseKey(key) : key
  return `${WEEKDAY_SHORT[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${
    MONTH_NAMES[d.getMonth()]
  } ${d.getFullYear()}`
}

export function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${y}`
}

export function monthLabelLong(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return `${MONTH_NAMES[m - 1]} ${y}`
}

/** Returns the last `count` month keys ending at the current month (oldest first). */
export function lastMonths(count: number, from: Date = new Date()): string[] {
  const out: string[] = []
  for (let i = count - 1; i >= 0; i--) out.push(monthKey(addMonths(from, -i)))
  return out
}

/** School working days in the last `days` days (excludes Sundays). */
export function recentWorkingDays(days: number, from: Date = new Date()): string[] {
  const out: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = addDays(from, -i)
    if (!isSunday(d)) out.push(dateKey(d))
  }
  return out
}

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
