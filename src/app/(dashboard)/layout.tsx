import React from 'react'
import DashboardLayout from '@/components/templates/DashboardLayout'

export default function AppDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  )
}
