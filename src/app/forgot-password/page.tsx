'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import AuthLayout from '@/components/templates/AuthLayout'
import Button from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      })
      if (resetError) throw resetError
      setSuccess('Tautan reset password telah dikirim ke email kamu!')
    } catch (err) {
      console.error('Reset error:', err)
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!mounted) {
    return <div className="min-h-screen bg-bg-base flex items-center justify-center p-4" />
  }

  return (
    <AuthLayout>
      <div className="max-w-md w-full mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-text-primary font-vietnam tracking-tight mb-2">
            Reset Password
          </h1>
          <p className="text-text-secondary text-sm font-medium">
            Masukkan email terdaftar kamu untuk menerima tautan reset password.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl mb-6 text-sm font-semibold border bg-danger-bg text-danger-text border-danger-border">
            {error}
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl mb-6 text-sm font-semibold border bg-success-bg text-success-text border-success-border">
            {success}
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-5">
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

          <Button
            type="submit"
            className="w-full py-3.5 text-sm font-bold rounded-full bg-green-primary hover:bg-green-hover active:bg-green-pressed text-bg-base transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
            loading={isLoading}
          >
            Kirim Tautan Reset
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-border-subtle text-center text-xs font-semibold text-text-secondary">
          <Link href="/login" className="text-green-primary font-bold hover:underline cursor-pointer">
            Kembali ke Halaman Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
