import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BellRing,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import { SCHOOL } from '@/data/school'
import { DEMO_PASSWORD } from '@/data/seed'
import { Avatar } from '@/components/ui/primitives'
import { HOME_BY_ROLE } from '@/App'
import type { Role } from '@/types'

const QUICK_ROLES: { role: Role; label: string; icon: typeof Users }[] = [
  { role: 'principal', label: 'Principal', icon: ShieldCheck },
  { role: 'teacher', label: 'Teacher', icon: GraduationCap },
  { role: 'student', label: 'Student', icon: Users },
  { role: 'parent', label: 'Parent', icon: Users },
]

const FEATURES = [
  { icon: ClipboardCheck, title: 'Automated Attendance', text: 'Digital attendance with instant parent alerts.' },
  { icon: Wallet, title: 'Fee Management', text: 'Track paid, partial and overdue fees in real time.' },
  { icon: BarChart3, title: 'Smart Analytics', text: 'Class, subject and student performance insights.' },
  { icon: BellRing, title: 'Parent Communication', text: 'In-app notifications ready for WhatsApp & SMS.' },
]

export default function Login() {
  const login = useStore((s) => s.login)
  const quickLogin = useStore((s) => s.quickLogin)
  const users = useStore((s) => s.users)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Resolve one real demo account per role straight from the store.
  const demoAccounts = QUICK_ROLES.map((q) => {
    const user = users.find((u) => u.role === q.role)
    return { ...q, email: user?.email ?? '', name: user?.name ?? q.label }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const result = login(email, password)
    if (!result.ok || !result.user) {
      setError(result.error ?? 'Unable to sign in.')
      return
    }
    navigate(HOME_BY_ROLE[result.user.role], { replace: true })
  }

  const handleQuick = (role: Role) => {
    setError('')
    const user = quickLogin(role)
    if (user) navigate(HOME_BY_ROLE[user.role], { replace: true })
  }

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword(DEMO_PASSWORD)
    setError('')
    const user = users.find((u) => u.email.toLowerCase() === demoEmail.toLowerCase())
    if (user) setNotice(`Demo account: ${user.name}`)
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* ---------------------------------------------------------- brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-10 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(1000px 500px at 10% -10%, #2544eb55, transparent), radial-gradient(800px 400px at 110% 110%, #3b64f655, transparent)',
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-royal-400 to-royal-700 shadow-lift">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                <path d="M12 3 21 7l-9 4-9-4z" fill="#fff" />
                <path d="M6 10v5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5l-6 2.5z" fill="#c7d7ff" />
              </svg>
            </span>
            <div>
              <p className="text-lg font-extrabold leading-tight">{SCHOOL.name}</p>
              <p className="text-xs text-navy-200">
                {SCHOOL.village}, Haryana · Estd. {SCHOOL.established}
              </p>
            </div>
          </div>

          <h1 className="mt-12 max-w-md text-4xl font-extrabold leading-tight">
            Smart School
            <br />
            Management System
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-200">
            {SCHOOL.tagline}
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
              >
                <f.icon size={20} className="text-royal-300" />
                <p className="mt-2 text-sm font-semibold">{f.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-navy-200">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-navy-300">
          <span className="font-medium">{SCHOOL.motto}</span>
          <span>{SCHOOL.affiliation}</span>
        </div>
      </div>

      {/* ----------------------------------------------------------- form panel */}
      <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-10">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-royal-500 to-navy-800 text-white">
              <GraduationCap size={22} />
            </span>
            <div>
              <p className="text-base font-extrabold text-navy-900">{SCHOOL.name}</p>
              <p className="text-xs text-slate-500">
                {SCHOOL.village}, Haryana
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
            Welcome back
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to access your {SCHOOL.shortName} dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="label" htmlFor="email">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  className="input pl-10"
                  placeholder="you@saraswati.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input pl-10 pr-11"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
            {!error && notice && (
              <p className="rounded-xl border border-royal-200 bg-royal-50 px-3.5 py-2.5 text-sm font-medium text-royal-700">
                {notice}
              </p>
            )}

            <button type="submit" className="btn-primary w-full py-3">
              <Sparkles size={16} /> Sign in
            </button>
          </form>

          <div className="mt-7">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Quick demo login
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {demoAccounts.map((q) => (
                <button
                  key={q.role}
                  type="button"
                  onClick={() => handleQuick(q.role)}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-royal-300 hover:shadow-card"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-700 transition group-hover:bg-royal-600 group-hover:text-white">
                    <q.icon size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-navy-900">{q.label}</span>
                    <span className="block truncate text-[11px] text-slate-400">
                      {q.email}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <ShieldCheck size={14} /> Demo credentials
            </p>
            <div className="space-y-1.5">
              {demoAccounts.map((q) => (
                <button
                  key={q.role}
                  type="button"
                  onClick={() => fillDemo(q.email)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-white"
                >
                  <Avatar name={q.name} size={26} />
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-600">
                    {q.email}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500 shadow-soft">
                    {DEMO_PASSWORD}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] leading-snug text-slate-400">
              Tip: use the quick-login buttons above to jump straight into any role
              dashboard. All data in this demo is simulated.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
