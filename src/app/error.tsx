'use client'

import React, { useEffect } from 'react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center shadow-xl border-none">
        <div className="text-5xl mb-6">🏜️</div>
        <h2 className="heading-3 mb-2">Waduh, ada kesalahan sistem!</h2>
        <p className="text-text-secondary mb-8">
          Terjadi kendala saat memuat halaman ini. Jangan khawatir, kamu bisa mencoba lagi.
        </p>
        <div className="flex flex-col gap-3">
          <Button onClick={() => reset()} className="w-full">
            Coba Lagi
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => window.location.href = '/dashboard'} 
            className="w-full text-brand-primary"
          >
            Kembali ke Dashboard
          </Button>
        </div>
      </Card>
    </div>
  )
}
