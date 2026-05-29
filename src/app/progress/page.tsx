import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import LevelBadge from '@/components/quiz/LevelBadge'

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

  // 4. Score Chart Data (Last 10 Quizzes)
  const chartData = (history || [])
    .slice(0, 10)
    .reverse()
    .map(h => ({
      score: h.score,
      date: new Date(h.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' })
    }))

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="heading-2">Progress Belajar Saya 📈</h1>
        <p className="text-text-secondary mt-1">Pantau perkembangan dan riwayat belajarmu di satu tempat.</p>
      </div>

      {/* Section 1 — Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
        {[
          { label: 'Streak Belajar', value: `${streak} Hari`, icon: '🔥', color: 'bg-orange-50 text-orange-600' },
          { label: 'Total Dokumen', value: totalDocs, icon: '📚', color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Quiz', value: totalQuiz, icon: '🎯', color: 'bg-green-50 text-green-600' },
          { label: 'Rata-rata Skor', value: `${Math.round(avgScore)}%`, icon: '⭐', color: 'bg-purple-50 text-purple-600' },
        ].map((stat, idx) => (
          <Card key={idx} className="p-4 md:p-6 border-none shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-2xl`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs text-text-secondary mb-0.5">{stat.label}</p>
              <p className="text-xl font-bold text-text-primary">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Section 4 — Grafik Skor (Simple Chart) */}
        <Card className="lg:col-span-2 p-6 md:p-8">
          <h3 className="heading-3 mb-6 flex items-center gap-2">
            <span>📊</span> Tren Skor (10 Quiz Terakhir)
          </h3>
          
          {!chartData.length ? (
            <div className="h-64 flex items-center justify-center text-text-muted italic">
              Belum ada data skor kuis.
            </div>
          ) : (
            <div className="space-y-4">
              {chartData.map((d, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 text-xs text-text-muted font-medium">{d.date}</div>
                  <div className="flex-1 h-8 bg-bg-subtle rounded-md overflow-hidden relative">
                    <div 
                      className={`h-full transition-all duration-1000 ease-out ${
                        d.score >= 80 ? 'bg-success' : d.score >= 60 ? 'bg-warning' : 'bg-danger'
                      }`}
                      style={{ width: `${d.score}%` }}
                    />
                    <span className="absolute right-3 top-1.5 text-[10px] font-bold text-text-primary bg-white/50 px-1 rounded">
                      {d.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Level Legend/Tips */}
        <Card className="p-6 md:p-8 bg-green-ghost/30 border-none">
          <h3 className="heading-3 mb-4">Tips Belajar 💡</h3>
          <ul className="space-y-4 text-sm text-text-secondary">
            <li className="flex gap-3">
              <span className="text-green-primary font-bold">1.</span>
              Capai skor &ge;80% 3x berturut-turut untuk naik level ke materi yang lebih sulit.
            </li>
            <li className="flex gap-3">
              <span className="text-green-primary font-bold">2.</span>
              Gunakan fitur Review untuk melihat kesalahanmu dan penjelasan AI.
            </li>
            <li className="flex gap-3">
              <span className="text-green-primary font-bold">3.</span>
              Tanyakan bagian yang sulit ke Chat AI sebelum mengambil kuis level berikutnya.
            </li>
          </ul>
        </Card>
      </div>

      {/* Section 2 — Progress per Dokumen */}
      <div className="mb-12">
        <h2 className="heading-3 mb-6">Progress per Dokumen</h2>
        {!allProgress || allProgress.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-text-secondary">Belum ada dokumen yang dipelajari.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allProgress.map((p) => (
              <Card key={p.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold text-text-primary text-lg truncate flex-1 mr-4">
                    {(p as any).documents.title}
                  </h4>
                  <LevelBadge level={p.current_level as any} size="sm" />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-secondary">Rata-rata Skor</span>
                    <span className="font-bold text-green-primary">{Math.round(p.avg_score)}%</span>
                  </div>
                  <div className="h-2 w-full bg-bg-subtle rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-primary rounded-full"
                      style={{ width: `${p.avg_score}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-text-muted mt-2">
                    <span>Total Quiz: {p.total_quiz}</span>
                    <span>Streak: {p.streak} Hari</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Section 3 — History Quiz (Table) */}
      <div>
        <h2 className="heading-3 mb-6">Riwayat Quiz</h2>
        {!history || history.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-text-secondary">Belum ada kuis yang diselesaikan. Yuk mulai belajar! 🎯</p>
          </Card>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border-default bg-white shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-bg-subtle text-text-muted font-bold tracking-wider uppercase text-[10px] border-b border-border-default">
                <tr>
                  <th className="px-6 py-4">Dokumen</th>
                  <th className="px-6 py-4">Level</th>
                  <th className="px-6 py-4">Skor</th>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-6 py-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-base">
                {history.map((h) => (
                  <tr key={h.id} className="hover:bg-bg-subtle/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-text-primary max-w-[200px] truncate">
                      {(h as any).documents.title}
                    </td>
                    <td className="px-6 py-4">
                      <LevelBadge level={h.level as any} size="sm" />
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full font-bold text-xs ${
                        h.score >= 80 ? 'bg-success/10 text-success' :
                        h.score >= 60 ? 'bg-warning/10 text-warning' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {h.score}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-text-muted text-xs">
                      {new Date(h.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/review/${h.id}`}>
                        <Button variant="ghost" size="sm" className="text-green-primary h-8 px-3">
                          Review
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
