'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import { Sun, Moon, User as UserIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import Image from 'next/image'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const { setTheme, resolvedTheme } = useTheme()
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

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

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.push('/')
    router.refresh()
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass-card border-b border-border-subtle' : 'bg-transparent border-b border-transparent'
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="shrink-0 flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-bg-surface flex items-center justify-center shadow-md group-hover:shadow-lg transition-all overflow-hidden border border-border-subtle p-1.5 dark:bg-bg-surface">
                <Image
                  src="/ragaku-logo.svg"
                  alt="Ragaku Logo"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="text-xl font-extrabold text-text-primary font-vietnam tracking-tight">RAGAKU</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-6 mr-4 cursor-pointer">
              {user && (
                <Link className="text-sm font-medium text-text-secondary hover:text-green-primary transition-colors" href="/dashboard">Dashboard</Link>
              )}
            </nav>

            <button
              className="p-2 rounded-full hover:bg-bg-subtle transition-colors text-text-primary cursor-pointer w-9 h-9 flex items-center justify-center"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {mounted ? (
                resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />
              ) : (
                <div className="w-5 h-5" />
              )}
            </button>

            <div className="hidden sm:block relative group">
              <button
                className="p-2 rounded-full hover:bg-bg-subtle transition-colors text-text-primary flex items-center justify-center cursor-pointer"
                title="Profile"
              >
                <UserIcon size={20} />
              </button>

              <div className="absolute right-0 mt-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top-right scale-95 group-hover:scale-100 z-50">
                <div className="bg-bg-base border border-border-subtle rounded-xl shadow-lg p-2 flex flex-col gap-1">
                  {user ? (
                    <>
                      <div className="px-3 py-2 text-sm text-text-secondary border-b border-border-subtle mb-1">
                        <p className="truncate font-medium text-text-primary">{user.email}</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-sm font-semibold text-danger-text hover:bg-danger-bg rounded-lg transition-colors"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="w-full text-center px-3 py-2 text-sm font-semibold bg-green-primary text-bg-base hover:bg-green-pressed rounded-lg transition-colors"
                    >
                      Login
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-text-primary hover:bg-bg-subtle transition-colors"
            >
              <span className="material-symbols-outlined cursor-pointer"> <UserIcon size={20} /></span>
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-bg-base border-t border-border-default animate-in slide-in-from-top duration-200">
          <div className="pt-2 pb-3 space-y-1 px-4">
            {user && (
              <Link
                href="/dashboard"
                className="block px-3 py-2 rounded-md text-base font-medium text-text-secondary hover:text-green-primary"
                onClick={() => setIsOpen(false)}
              >
                Dashboard
              </Link>
            )}
            {user ? (
              <button
                onClick={() => {
                  handleLogout()
                  setIsOpen(false)
                }}
                className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-text-secondary hover:text-green-primary"
              >
                Logout ({user.email})
              </button>
            ) : (
              <Link
                href="/login"
                className="block px-3 py-2 rounded-md text-base font-medium text-text-secondary hover:text-green-primary"
                onClick={() => setIsOpen(false)}
              >
                Login / Mulai Belajar
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
