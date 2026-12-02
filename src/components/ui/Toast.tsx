import { X } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { ToastContext, type ToastMessage, type ToastTone } from './ToastContext'

interface ToastItem extends ToastMessage {
  id: number
}

const toneClasses: Record<ToastTone, string> = {
  info: 'border-white/15 bg-panel-raised text-on-surface',
  success: 'border-primary/40 bg-panel-raised text-primary',
  warning: 'border-warning/40 bg-panel-raised text-warning',
  error: 'border-negative/40 bg-panel-raised text-negative',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const pushToast = useCallback((toast: ToastMessage) => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 4500)
  }, [])

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border p-4 shadow-float ${toneClasses[toast.tone]}`}
          >
            <div>
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.message ? (
                <p className="mt-1 text-xs text-text-muted">{toast.message}</p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== toast.id))
              }
              className="text-text-muted hover:text-on-surface"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
