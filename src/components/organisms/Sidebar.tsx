'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import {
  LayoutDashboard,
  LineChart,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  X
} from 'lucide-react'
import { useTheme } from 'next-themes'
import Image from 'next/image'

interface SidebarProps {
  isCollapsed: boolean
  toggleCollapse: () => void
  isMobileOpen: boolean
  onCloseMobile: () => void
}

export default function Sidebar({ isCollapsed, toggleCollapse, isMobileOpen, onCloseMobile }: SidebarProps) {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()

  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
    }

    getSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.push('/')
    router.refresh()
  }

  const navLinks = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Progress', href: '/progress', icon: LineChart },
  ]

  return (
    <>
      {/* Mobile backdrop overlay — only visible on mobile when drawer is open */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="md:hidden fixed inset-0 bg-bg-overlay/60 backdrop-blur-sm z-30 animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-bg-surface border-r border-border-subtle shadow-md transition-transform duration-300 z-40 flex flex-col w-64
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:transition-all
          ${isCollapsed ? 'md:w-20' : 'md:w-64'}
        `}
      >
        <div className="h-24 flex items-center justify-between px-6 border-b border-border-subtle shrink-0 relative">
          <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? 'md:justify-center md:w-full' : ''}`}>
            <div className="w-10 h-10 rounded-full bg-green-primary flex items-center justify-center shadow-md shrink-0">
              <Image
                src="/ragaku-logo.svg"
                alt="Ragaku Logo"
                width={24}
                height={24}
                className="w-6 h-6 object-contain brightness-0 invert"
              />
            </div>
            <div className={`flex flex-col ${isCollapsed ? 'md:hidden' : ''}`}>
              <span className="text-lg font-extrabold text-text-primary font-vietnam tracking-tight leading-none whitespace-nowrap">RAGAKU AI</span>
              <span className="text-[8px] font-bold text-text-muted uppercase tracking-widest mt-1 whitespace-nowrap">Your Learning Sanctuary</span>
            </div>
          </div>

          {/* Mobile close button — only visible on mobile */}
          <button
            onClick={onCloseMobile}
            className="md:hidden w-9 h-9 flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-subtle rounded-full transition-colors"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

          {/* Desktop collapse toggle — only visible on desktop */}
          <button
            onClick={toggleCollapse}
            className="hidden md:flex absolute top-6 -right-3 w-6 h-6 bg-bg-surface border border-border-subtle rounded-full items-center justify-center text-text-secondary hover:text-green-primary hover:bg-green-ghost transition-colors shadow-sm z-50"
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav className="flex-1 py-8 px-4 flex flex-col gap-2 overflow-y-auto">
          {navLinks.map((link) => {
            const isActive = pathname.startsWith(link.href)
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={onCloseMobile}
                className={`flex items-center gap-4 px-4 py-3 rounded-full transition-colors group ${isActive
                  ? 'bg-green-soft text-green-primary font-bold shadow-sm'
                  : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary font-medium'
                  } ${isCollapsed ? 'md:justify-center md:px-0' : ''}`}
                title={isCollapsed ? link.name : undefined}
              >
                <link.icon size={20} className={`shrink-0 ${isActive ? 'text-green-primary' : 'text-text-secondary group-hover:text-text-primary'}`} />
                <span className={`whitespace-nowrap ${isCollapsed ? 'md:hidden' : ''}`}>{link.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-6 shrink-0 flex flex-col gap-4">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors font-medium ${isCollapsed ? 'md:justify-center md:px-0' : ''
              }`}
            title={isCollapsed ? "Toggle Theme" : undefined}
          >
            {mounted ? (
              resolvedTheme === 'dark' ? <Sun size={20} className="shrink-0" /> : <Moon size={20} className="shrink-0" />
            ) : (
              <div className="w-5 h-5 shrink-0" />
            )}
            <span className={`whitespace-nowrap ${isCollapsed ? 'md:hidden' : ''}`}>{mounted ? (resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode') : 'Loading...'}</span>
          </button>

          <button
            onClick={handleLogout}
            className={`flex items-center gap-4 px-4 py-2.5 rounded-full text-text-secondary hover:bg-danger-bg hover:text-danger-text transition-colors font-medium ${isCollapsed ? 'md:justify-center md:px-0' : ''
              }`}
            title={isCollapsed ? "Logout" : undefined}
          >
            <LogOut size={20} className="shrink-0" />
            <span className={`whitespace-nowrap ${isCollapsed ? 'md:hidden' : ''}`}>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
