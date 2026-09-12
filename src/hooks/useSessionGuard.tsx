'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface SessionGuardContextValue {
  /** Apakah ada sesi aktif (quiz/flashcard berlangsung). */
  isActive: boolean
  /** Set status sesi aktif — dipanggil quiz/flashcard page. */
  setActive: (active: boolean) => void
  /** Minta navigasi ke href. Jika aktif, tampilkan modal; jika tidak, langsung push. */
  requestNavigation: (href: string) => void
  /** Href yang tertunda (menunggu konfirmasi user). */
  pendingHref: string | null
  /** Konfirmasi keluar — navigasi ke pendingHref. */
  confirmExit: () => void
  /** Batal keluar — tutup modal. */
  cancelExit: () => void
}

const SessionGuardContext = createContext<SessionGuardContextValue | null>(null)

export function SessionGuardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isActive, setIsActive] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)

  const setActive = useCallback((active: boolean) => {
    setIsActive(active)
  }, [])

  const requestNavigation = useCallback(
    (href: string) => {
      if (isActive) {
        setPendingHref(href)
      } else {
        // Non-aktif: langsung eksekusi (push atau logout)
        if (href === '__logout__') {
          const runLogout = async () => {
            const { createClient } = await import('@/lib/supabase/client')
            const supabase = createClient()
            await supabase.auth.signOut()
            router.push('/')
            router.refresh()
          }
          runLogout()
        } else {
          router.push(href)
        }
      }
    },
    [isActive, router]
  )

  const confirmExit = useCallback(() => {
    if (pendingHref) {
      setIsActive(false)
      const href = pendingHref
      setPendingHref(null)
      // Special case: logout lewat Supabase lalu redirect ke landing.
      if (href === '__logout__') {
        const runLogout = async () => {
          const { createClient } = await import('@/lib/supabase/client')
          const supabase = createClient()
          await supabase.auth.signOut()
          router.push('/')
          router.refresh()
        }
        runLogout()
      } else {
        router.push(href)
      }
    }
  }, [pendingHref, router])

  const cancelExit = useCallback(() => {
    setPendingHref(null)
  }, [])

  // beforeunload: intercept refresh/close tab saat sesi aktif.
  // Catatan: browser hanya menampilkan prompt generik, teks tidak bisa dikustomisasi.
  useEffect(() => {
    if (!isActive) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isActive])

  return (
    <SessionGuardContext.Provider
      value={{ isActive, setActive, requestNavigation, pendingHref, confirmExit, cancelExit }}
    >
      {children}
    </SessionGuardContext.Provider>
  )
}

export function useSessionGuard() {
  const ctx = useContext(SessionGuardContext)
  if (!ctx) {
    throw new Error('useSessionGuard must be used within SessionGuardProvider')
  }
  return ctx
}