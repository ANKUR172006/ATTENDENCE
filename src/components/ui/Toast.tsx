import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

type ToastTone = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  tone: ToastTone
}

interface ToastContextValue {
  push: (message: string, tone?: ToastTone) => void
}

const ToastContext = createContext<ToastContextValue>({ push: () => {} })

export function useToast() {
  return useContext(ToastContext)
}

const TONE_STYLES: Record<ToastTone, { ring: string; icon: ReactNode }> = {
  success: {
    ring: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: <CheckCircle2 size={18} className="text-emerald-600" />,
  },
  error: {
    ring: 'border-red-200 bg-red-50 text-red-800',
    icon: <AlertTriangle size={18} className="text-red-600" />,
  },
  warning: {
    ring: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: <AlertTriangle size={18} className="text-amber-600" />,
  },
  info: {
    ring: 'border-royal-200 bg-royal-50 text-royal-800',
    icon: <Info size={18} className="text-royal-600" />,
  },
}

let toastSeq = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      toastSeq += 1
      const id = toastSeq
      setToasts((prev) => [...prev, { id, message, tone }])
      window.setTimeout(() => remove(id), 3800)
    },
    [remove],
  )

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lift animate-slide-in ${TONE_STYLES[toast.tone].ring}`}
          >
            <span className="mt-0.5">{TONE_STYLES[toast.tone].icon}</span>
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              onClick={() => remove(toast.id)}
              className="mt-0.5 text-current opacity-50 transition hover:opacity-100"
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
