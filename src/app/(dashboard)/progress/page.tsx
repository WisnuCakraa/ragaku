import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProgressDashboard } from '@/components/organisms/ProgressDashboard'

export const dynamic = 'force-dynamic'

export default async function ProgressPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 1. Fetch History with Documents (raw — filtering happens on client)
  const { data: history, error: historyError } = await supabase
    .from('quiz_history')
    .select(`
      *,
      documents (
        title
      )
    `)
    .order('created_at', { ascending: false })

  // 2. Fetch All Progress with Documents
  const { data: allProgress, error: progressError } = await supabase
    .from('user_progress')
    .select(`
      *,
      documents (
        title
      )
    `)

  if (historyError || progressError) {
    console.error('Error fetching progress data:', historyError || progressError)
  }

  return (
    <div className="bg-bg-base min-h-screen">
      <ProgressDashboard
        history={history || []}
        progress={allProgress || []}
      />
    </div>
  )
}