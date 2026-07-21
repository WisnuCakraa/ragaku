'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import { Eye, EyeOff } from 'lucide-react'

export default function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSignUp, setIsSignUp] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        })
        if (signUpError) throw signUpError
        setError('Cek email kamu untuk konfirmasi pendaftaran!')
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (signInError) throw signInError
        
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('oauth_persist', rememberMe ? 'true' : 'false')
        }

        router.push('/dashboard')
        router.refresh()
      }
    } catch (err) {
      console.error('Auth error:', err)
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-md w-full mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-text-primary font-vietnam tracking-tight mb-2">
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="text-text-secondary text-sm font-medium">
          {isSignUp
            ? 'Start your learning journey and save your progress.'
            : 'Access your learning dashboard and personal AI tutor.'}
        </p>
      </div>
      <div className="flex bg-bg-subtle p-1 rounded-full border border-border-subtle mb-8 max-w-[280px] transition-colors duration-300">
        <button
          type="button"
          onClick={() => {
            setIsSignUp(false)
            setError(null)
          }}
          className={`flex-1 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer ${!isSignUp
              ? 'bg-bg-surface text-text-primary shadow-sm border border-border-subtle'
              : 'text-text-secondary hover:text-text-primary'
            }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setIsSignUp(true)
            setError(null)
          }}
          className={`flex-1 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer ${isSignUp
              ? 'bg-bg-surface text-text-primary shadow-sm border border-border-subtle'
              : 'text-text-secondary hover:text-text-primary'
            }`}
        >
          Register
        </button>
      </div>
      {error && (
        <div className={`p-4 rounded-xl mb-6 text-sm font-semibold border ${error.includes('Cek email')
            ? 'bg-success-bg text-success-text border-success-border'
            : 'bg-danger-bg text-danger-text border-danger-border'
          }`}>
          {error}
        </div>
      )}
      <form onSubmit={handleAuth} className="space-y-5">
        <div>
          <label className="block text-[10px] font-extrabold text-text-secondary uppercase tracking-wider mb-2">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-border-default bg-bg-surface text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-brand focus:ring-0 transition-all duration-200 text-sm font-medium"
            placeholder="hello@example.com"
          />
        </div>

        <div>
          <label className="block text-[10px] font-extrabold text-text-secondary uppercase tracking-wider mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 pr-12 rounded-xl border border-border-default bg-bg-surface text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-brand focus:ring-0 transition-all duration-200 text-sm font-medium"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold py-1">
          <label className="flex items-center gap-2 text-text-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-sm border-border-default text-green-primary focus:ring-green-primary focus:ring-offset-0 cursor-pointer"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-green-primary font-bold hover:underline"
          >
            Forgot Password?
          </Link>
        </div>
        <Button
          type="submit"
          className="w-full py-3.5 text-sm font-bold rounded-full bg-green-primary hover:bg-green-hover active:bg-green-pressed text-bg-base transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
          loading={isLoading}
        >
          {isSignUp ? 'Create Account' : 'Continue to Dashboard'}
        </Button>
      </form>
      <div className="mt-8 pt-6 border-t border-border-subtle text-center text-xs font-semibold text-text-secondary">
        {isSignUp ? (
          <p>
            Already have an account?{' '}
            <button
              onClick={() => setIsSignUp(false)}
              className="text-green-primary font-bold hover:underline cursor-pointer ml-1"
            >
              Login to save progress
            </button>
          </p>
        ) : (
          <p>
            Don&apos;t have an account?{' '}
            <button
              onClick={() => setIsSignUp(true)}
              className="text-green-primary font-bold hover:underline cursor-pointer ml-1"
            >
              Register to save progress
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
