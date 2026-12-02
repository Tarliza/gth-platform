import { createContext } from 'react'

export type ToastTone = 'info' | 'success' | 'warning' | 'error'

export interface ToastMessage {
  title: string
  message?: string
  tone: ToastTone
}

export interface ToastContextValue {
  pushToast: (toast: ToastMessage) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
