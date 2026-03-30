'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
        router.push('/dashboard')
        router.refresh()
      }
    } catch (err: any) {
      console.error('Auth error:', err)
      setError(err.message || 'Terjadi kesalahan sistem.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg-subtle flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 shadow-xl border-none">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <span className="text-3xl font-bold text-brand-primary">ragaku</span>
          </Link>
          <h1 className="text-2xl font-bold text-text-primary">
            {isSignUp ? 'Buat Akun Baru' : 'Selamat Datang Kembali'}
          </h1>
          <p className="text-text-secondary text-sm mt-2">
            {isSignUp 
              ? 'Mulai perjalanan belajarmu hari ini.' 
              : 'Silakan masuk untuk melanjutkan belajar.'}
          </p>
        </div>

        {error && (
          <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${
            error.includes('Cek email') 
              ? 'bg-green-50 text-green-700 border border-green-100' 
              : 'bg-red-50 text-red-700 border border-red-100'
          }`}>
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-base focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all bg-bg-subtle/30"
              placeholder="nama@kampus.ac.id"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-base focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all bg-bg-subtle/30"
              placeholder="••••••••"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full py-4 text-lg font-bold shadow-lg shadow-brand-primary/20"
            loading={isLoading}
          >
            {isSignUp ? 'Daftar Sekarang' : 'Masuk ke Dashboard'}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-border-base text-center">
          <p className="text-sm text-text-secondary">
            {isSignUp ? 'Sudah punya akun?' : 'Belum punya akun?'}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="ml-2 text-brand-primary font-bold hover:underline"
            >
              {isSignUp ? 'Masuk' : 'Daftar Gratis'}
            </button>
          </p>
        </div>
      </Card>
    </div>
  )
}
