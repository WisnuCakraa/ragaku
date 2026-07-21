'use client'

import React, { useState, useEffect } from 'react'
import AuthLayout from '@/components/templates/AuthLayout'
import AuthForm from '@/components/organisms/AuthForm'

export default function LoginPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="min-h-screen bg-bg-base flex items-center justify-center p-4" />
  }

  return (
    <AuthLayout>
      <AuthForm />
    </AuthLayout>
  )
}
