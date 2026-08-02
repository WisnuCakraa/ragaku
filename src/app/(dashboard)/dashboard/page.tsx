import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProgressStats from '@/components/dashboard/ProgressStats'
import RecentKnowledgeBases from '@/components/organisms/RecentKnowledgeBases'
import IngestCard from '@/components/organisms/IngestCard'
import Image from 'next/image'
import { getLevelFromXp, getTierTitle } from '@/lib/xp'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  // 1. Fetch Documents
  const { data: documents, error: docsError } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false })

  // 2. Fetch Progress
  const { data: progressData } = await supabase
    .from('user_progress')
    .select('*')

  if (docsError) {
    console.error('Error fetching documents:', docsError)
  }

  // 3. Aggregate Stats
  const totalDocs = documents?.length || 0
  const totalQuiz = progressData?.reduce((acc, curr) => acc + curr.total_quiz, 0) || 0
  const avgScore = progressData?.length
    ? progressData.reduce((acc, curr) => acc + curr.avg_score, 0) / progressData.length
    : 0

  // 4. Compute level, title & total XP from real aggregation
  const totalXp = progressData?.reduce((acc, curr) => acc + (curr.xp || 0), 0) || 0
  const currentLevel = getLevelFromXp(totalXp)
  const currentTitle = getTierTitle(currentLevel)

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-text-primary font-vietnam mb-2">
            Welcome back, {user.email?.split('@')[0]}
          </h1>
          <p className="text-sm font-medium text-text-secondary">
            Your learning sanctuary is ready for your focus session today.
          </p>
        </div>

        {/* User Level Pill */}
        <div className="flex items-center gap-4 bg-bg-surface px-5 py-2.5 rounded-full shadow-sm shrink-0">
          <div className="w-10 h-10 rounded-full bg-bg-tint overflow-hidden shrink-0 border-2 border-green-primary/20">
            {/* Placeholder for User Avatar */}
            <Image
              src={`https://placehold.net/avatar.svg`}
              alt="User avatar"
              width={40}
              height={40}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
              {currentTitle}
            </span>
            <span className="text-sm font-bold text-green-primary capitalize">
              {currentLevel} Tier
            </span>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section>
        <ProgressStats
          totalDocs={totalDocs}
          totalQuiz={totalQuiz}
          avgScore={avgScore}
          totalXp={totalXp}
        />
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <RecentKnowledgeBases documents={documents || []} progressData={progressData || []} />
        </div>
        {/* IngestCard besar hanya tampil di desktop. 
            Di mobile, tombol upload compact ada di header RecentKnowledgeBases. */}
        <div className="hidden lg:block lg:col-span-1">
          <IngestCard />
        </div>
      </section>
    </div>
  )
}