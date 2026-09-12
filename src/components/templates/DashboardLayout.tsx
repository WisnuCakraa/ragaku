'use client'

import React, { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from '@/components/organisms/Sidebar'
import ExitConfirmModal from '@/components/organisms/ExitConfirmModal'
import { SessionGuardProvider } from '@/hooks/useSessionGuard'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <SessionGuardProvider>
      <div className="min-h-screen bg-bg-base flex">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />
        <div
          className={`flex-1 min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
            }`}
        >
          <div className="md:hidden sticky top-0 z-20 bg-bg-surface/80 backdrop-blur-sm border-b border-border-subtle px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="w-10 h-10 flex items-center justify-center rounded-full text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <span className="font-extrabold text-text-primary font-vietnam tracking-tight">RAGAKU AI</span>
            <div className="w-10 h-10" />
          </div>
          <main className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
        <ExitConfirmModal />
      </div>
    </SessionGuardProvider>
  )
}