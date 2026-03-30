import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ProgressStats from '@/components/dashboard/ProgressStats'
import DocumentCard from '@/components/dashboard/DocumentCard'
import Button from '@/components/ui/Button'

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
  const { data: progressData, error: progressError } = await supabase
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
  const streak = progressData?.length 
    ? Math.max(...progressData.map(p => p.streak)) 
    : 0

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="heading-2">Halo, {user.email?.split('@')[0]}! 👋</h1>
          <p className="text-text-secondary mt-1">
            {new Date().toLocaleDateString('id-ID', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <Link href="/upload">
          <Button className="w-full md:w-auto">
            <span>➕</span> Upload Dokumen Baru
          </Button>
        </Link>
      </div>

      {/* Stats Section */}
      <ProgressStats 
        totalDocs={totalDocs}
        totalQuiz={totalQuiz}
        avgScore={avgScore}
        streak={streak}
      />

      {/* Document Grid */}
      <div className="section-header mb-6">
        <h2 className="heading-3">Dokumen Saya</h2>
      </div>

      {!documents || documents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-border-strong p-20 text-center">
          <div className="text-5xl mb-6">📂</div>
          <h3 className="heading-3 mb-2">Belum ada dokumen</h3>
          <p className="text-text-secondary mb-8 max-w-sm mx-auto">
            Mulai belajarmu dengan mengupload materi kuliah dalam format PDF.
          </p>
          <Link href="/upload">
            <Button variant="secondary">Upload Sekarang</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <DocumentCard 
              key={doc.id} 
              document={doc} 
              progress={progressData?.find(p => p.doc_id === doc.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
