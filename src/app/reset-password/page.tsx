'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AuthLayout from '@/components/templates/AuthLayout'
import Button from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff } from 'lucide-react'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      })
      if (updateError) throw updateError
      setSuccess('Password kamu berhasil diperbarui!')
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } catch (err) {
      console.error('Update error:', err)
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
            Password Baru
          </h1>
          <p className="text-text-secondary text-sm font-medium">
            Masukkan password baru kamu untuk mengamankan akun.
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

        <form onSubmit={handleUpdatePassword} className="space-y-5">
          <div>
            <label className="block text-[10px] font-extrabold text-text-secondary uppercase tracking-wider mb-2">
              Password Baru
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

          <Button
            type="submit"
            className="w-full py-3.5 text-sm font-bold rounded-full bg-green-primary hover:bg-green-hover active:bg-green-pressed text-bg-base transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
            loading={isLoading}
          >
            Perbarui Password
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
