import type { ReactNode } from 'react'

export function Field({
  label,
  children,
  className = '',
  hint,
}: {
  label: string
  children: ReactNode
  className?: string
  hint?: string
}) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  )
}

export function IconButton({
  children,
  title,
  onClick,
  danger = false,
  tone = 'default',
}: {
  children: ReactNode
  title: string
  onClick: () => void
  danger?: boolean
  tone?: 'default' | 'primary'
}) {
  const styles = danger
    ? 'border-red-200 text-red-600 hover:bg-red-50'
    : tone === 'primary'
      ? 'border-royal-200 text-royal-600 hover:bg-royal-50'
      : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-navy-800'
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg border transition ${styles}`}
    >
      {children}
    </button>
  )
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className = '',
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <input
      className={`input ${className}`}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
