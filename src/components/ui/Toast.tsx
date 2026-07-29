'use client'

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'
export type ToastPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center'

export interface ToastItem {
  id: string
  message: string
  type: ToastType
  title?: string
  duration?: number
  position?: ToastPosition
}

export interface ToastOptions {
  title?: string
  duration?: number
  position?: ToastPosition
}

type ToastFn = {
  (message: string, type?: ToastType, options?: ToastOptions): void
  success: (message: string, options?: ToastOptions) => void
  error: (message: string, options?: ToastOptions) => void
  warning: (message: string, options?: ToastOptions) => void
  info: (message: string, options?: ToastOptions) => void
}

interface ToastContextType {
  toast: ToastFn
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (message: string, type: ToastType = 'info', options?: ToastOptions) => {
      const id = Math.random().toString(36).substring(2, 9)
      const duration = options?.duration ?? 4000
      const position = options?.position ?? 'top-right'
      const title = options?.title

      setToasts((prev) => [
        ...prev,
        { id, message, type, title, duration, position }
      ])

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
    },
    [removeToast]
  )

  // Build a stable toast action object via Object.assign (no mutation statements, no `any`).
  // Object.assign returns a new object in a single expression, satisfying the
  // react-hooks/immutable-value ESLint rule.
  const toastAction = useMemo<ToastFn>(
    () =>
      Object.assign(
        (message: string, type?: ToastType, options?: ToastOptions) => {
          addToast(message, type, options)
        },
        {
          success: (message: string, options?: ToastOptions) => addToast(message, 'success', options),
          error: (message: string, options?: ToastOptions) => addToast(message, 'error', options),
          warning: (message: string, options?: ToastOptions) => addToast(message, 'warning', options),
          info: (message: string, options?: ToastOptions) => addToast(message, 'info', options),
        }
      ) as ToastFn,
    [addToast]
  )

  // Group toasts by their active position container
  const positionGroups = toasts.reduce((groups, t) => {
    const pos = t.position || 'top-right'
    if (!groups[pos]) {
      groups[pos] = []
    }
    groups[pos].push(t)
    return groups
  }, {} as Record<ToastPosition, ToastItem[]>)

  const getPositionClasses = (position: ToastPosition) => {
    switch (position) {
      case 'top-right':
        return 'top-6 right-6 flex-col-reverse items-end'
      case 'top-left':
        return 'top-6 left-6 flex-col-reverse items-start'
      case 'bottom-right':
        return 'bottom-6 right-6 flex-col items-end'
      case 'bottom-left':
        return 'bottom-6 left-6 flex-col items-start'
      case 'top-center':
        return 'top-6 left-1/2 -translate-x-1/2 flex-col-reverse items-center'
      case 'bottom-center':
        return 'bottom-6 left-1/2 -translate-x-1/2 flex-col items-center'
      default:
        return 'top-6 right-6 flex-col-reverse items-end'
    }
  }

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} className="text-green-primary shrink-0 mt-0.5" />
      case 'error':
        return <AlertCircle size={18} className="text-danger-text shrink-0 mt-0.5" />
      case 'warning':
        return <AlertTriangle size={18} className="text-warning-text shrink-0 mt-0.5" />
      case 'info':
        return <Info size={18} className="text-info-text shrink-0 mt-0.5" />
    }
  }

  return (
    <ToastContext.Provider value={{ toast: toastAction }}>
      {children}

      {/* Dynamic multi-position overlay containers */}
      {Object.entries(positionGroups).map(([position, list]) => {
        if (list.length === 0) return null

        return (
          <div
            key={position}
            className={`fixed z-[9999] flex gap-3 pointer-events-none w-full max-w-sm md:max-w-md ${getPositionClasses(
              position as ToastPosition
            )}`}
          >
            {list.map((t) => (
              <div
                key={t.id}
                className="pointer-events-auto flex items-start gap-3 bg-bg-surface border border-border-subtle p-4 rounded-xl shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom-3 max-w-sm w-[calc(100vw-32px)]"
              >
                {getIcon(t.type)}
                <div className="flex-1 min-w-0">
                  {t.title && (
                    <h4 className="text-xs font-extrabold text-text-primary uppercase tracking-wider mb-1 font-jakarta">
                      {t.title}
                    </h4>
                  )}
                  <p className="text-sm font-medium text-text-secondary leading-normal font-jakarta">
                    {t.message}
                  </p>
                </div>
                <button
                  onClick={() => removeToast(t.id)}
                  className="p-1 text-text-muted hover:text-text-primary rounded-full hover:bg-bg-subtle transition-colors shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )
      })}
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}