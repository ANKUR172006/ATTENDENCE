import { MONTH_NAMES } from './date'

/** ₹1,20,000 — Indian digit grouping. */
export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Deterministic pastel-ish avatar colour from a name. */
const AVATAR_COLORS = [
  '#2544eb',
  '#0e2148',
  '#0f766e',
  '#b45309',
  '#7c3aed',
  '#be123c',
  '#0369a1',
  '#15803d',
  '#a16207',
  '#9d174d',
]

export function avatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

/** Grade from a percentage. */
export function gradeFor(percent: number): string {
  if (percent >= 90) return 'A+'
  if (percent >= 80) return 'A'
  if (percent >= 70) return 'B'
  if (percent >= 60) return 'C'
  if (percent >= 40) return 'D'
  return 'F'
}

export function gradeRemark(percent: number): string {
  if (percent >= 90) return 'Outstanding performance'
  if (percent >= 80) return 'Excellent work'
  if (percent >= 70) return 'Very good'
  if (percent >= 60) return 'Good, keep improving'
  if (percent >= 40) return 'Needs more practice'
  return 'Requires special attention'
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

export function monthNameFromKey(key: string): string {
  const m = Number(key.split('-')[1])
  return MONTH_NAMES[m - 1]
}

export function classLabel(standard: number, section: string): string {
  return `Class ${standard}-${section}`
}
