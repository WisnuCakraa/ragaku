import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProgressDashboard } from '@/components/organisms/ProgressDashboard'
import { QuizLevel } from '@/types'

export const dynamic = 'force-dynamic'

export default async function ProgressPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 1. Fetch History with Documents
  const { data: history, error: historyError } = await supabase
    .from('quiz_history')
    .select(`
      *,
      documents (
        title
      )
    `)
    .order('created_at', { ascending: false })

  // 2. Fetch All Progress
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

  // 3. Aggregate Overall Stats
  const totalDocs = allProgress?.length || 0
  const totalQuiz = history?.length || 0
  const avgScore = allProgress?.length
    ? allProgress.reduce((acc, curr) => acc + curr.avg_score, 0) / allProgress.length
    : 0
  const streak = allProgress?.length
    ? Math.max(...allProgress.map(p => p.streak))
    : 0

  const stats = { totalDocs, totalQuiz, avgScore, streak }

  // 4. Score Chart Data (Last 10 Quizzes)
  const chartData = (history || [])
    .slice(0, 10)
    .reverse()
    .map(h => ({
      score: h.score,
      date: new Date(h.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' })
    }))

  // 5. Mock Radar Data for Bloom's Taxonomy
  const radarData = [
    { subject: 'Mengingat', A: 90, fullMark: 100 },
    { subject: 'Memahami', A: 85, fullMark: 100 },
    { subject: 'Mengaplikasikan', A: 75, fullMark: 100 },
    { subject: 'Menganalisis', A: 60, fullMark: 100 },
    { subject: 'Mengevaluasi', A: 70, fullMark: 100 },
    { subject: 'Mencipta', A: 50, fullMark: 100 },
  ]

  // 6. Aggregate XP
  const currentXP = allProgress?.reduce((acc, curr) => acc + (curr.xp || 0), 0) || 0
  let currentLevel = 'beginner'
  if (currentXP >= 500) currentLevel = 'intermediate'
  if (currentXP >= 1200) currentLevel = 'advanced'

  return (
    <div className="bg-bg-base min-h-screen">
      <ProgressDashboard
        stats={stats}
        chartData={chartData}
        radarData={radarData}
        currentXP={currentXP}
        currentLevel={currentLevel as QuizLevel}
      />
    </div>
  )
}
