import React from 'react'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

export default function AuthErrorPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg-subtle flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center shadow-xl border-none">
        <div className="text-5xl mb-6">⚠️</div>
        <h1 className="text-2xl font-bold text-red-600 mb-2">Autentikasi Gagal</h1>
        <p className="text-text-secondary mb-8">
          Tautan konfirmasi mungkin sudah kadaluarsa atau tidak valid. Silakan coba mendaftar ulang atau hubungi bantuan.
        </p>
        <Link href="/login">
          <Button className="w-full">Kembali ke Login</Button>
        </Link>
      </Card>
    </div>
  )
}
