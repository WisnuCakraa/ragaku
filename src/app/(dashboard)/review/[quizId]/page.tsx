import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import LevelBadge from '@/components/quiz/LevelBadge'
import Button from '@/components/ui/Button'
import { QuizLevel } from '@/types'

export const dynamic = 'force-dynamic'

interface ReviewPageProps {
  params: Promise<{
    quizId: string
  }>
}

interface HistoryQuestion {
  question: string
  options: string[]
  correctAnswer: string
  userAnswer: string
  explanation: string
  /** Level Bloom soal (C1-C2 / C3-C4 / C5) — diinjeksikan prompt generator. */
  bloomLevel?: string
}

interface QuizHistoryWithDoc {
  id: string
  created_at: string
  level: QuizLevel
  score: number
  questions: HistoryQuestion[]
  documents: {
    title: string
  } | null
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { quizId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')


  // 1. Fetch Quiz History
  const { data, error } = await supabase
    .from('quiz_history')
    .select(`
      *,
      documents (
        title
      )
    `)
    .eq('id', quizId)
    .single()

  const history = data as QuizHistoryWithDoc

  if (error || !history) {
    console.error('Error fetching quiz history:', error)
    redirect('/progress')
  }

  const questions = history.questions
  const correctCount = questions.filter(q => q.userAnswer === q.correctAnswer).length
  const totalQuestions = questions.length

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Navigation */}
      <Link href="/progress" className="inline-flex items-center gap-2 text-green-primary hover:text-green-pressed font-semibold mb-6 transition-colors">
        <span>←</span> Kembali ke Progress
      </Link>

      {/* Header Card */}
      <Card className="p-8 md:p-10 mb-10 border-none shadow-md bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <LevelBadge level={history.level} size="md" />
              <span className="text-text-muted text-sm capitalize">
                {new Date(history.created_at).toLocaleDateString('id-ID', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <h1 className="heading-2 mb-2">{history.documents?.title || 'Dokumen'}</h1>
            <p className="text-text-secondary">Hasil Review Pembelajaran</p>
          </div>
          <div className="bg-bg-subtle p-6 rounded-2xl flex flex-col items-center justify-center min-w-[140px] border border-border-default">
            <span className="text-4xl font-black text-green-primary mb-1">{history.score}%</span>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest text-center">
              {correctCount} / {totalQuestions} BENAR
            </span>
          </div>
        </div>
      </Card>

      {/* Question List */}
      <div className="space-y-8">
        <h2 className="heading-3 mb-6 flex items-center gap-3">
          <span>🧐</span> Detail Jawaban
        </h2>

        {questions.map((q, idx) => {
          const isCorrect = q.userAnswer === q.correctAnswer

          return (
            <Card key={idx} className={`p-6 md:p-8 border-l-4 transition-all hover:shadow-md ${isCorrect ? 'border-l-success' : 'border-l-danger'
              }`}>
              <div className="flex items-start gap-4 mb-6">
                <span className="shrink-0 w-8 h-8 rounded-full bg-bg-subtle flex items-center justify-center font-bold text-text-secondary text-sm">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  {q.bloomLevel && (
                    <span className="inline-flex items-center gap-1 mb-2 px-2 py-0.5 rounded-full bg-ai-bg/30 border border-ai-accent/30 text-[10px] font-bold text-ai-accent uppercase tracking-wider">
                      Bloom {q.bloomLevel}
                    </span>
                  )}
                  <p className="text-lg font-medium text-text-primary leading-relaxed">
                    {q.question}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {q.options.map((option: string, optIdx: number) => {
                  const isUserAnswer = q.userAnswer === option
                  const isCorrectAnswer = q.correctAnswer === option

                  let style = 'bg-bg-subtle border-border-default text-text-secondary grayscale opacity-60'
                  let icon = null

                  if (isCorrectAnswer) {
                    style = 'bg-success/10 border-success text-success font-semibold grayscale-0 opacity-100 ring-2 ring-success/20'
                    icon = '✅'
                  } else if (isUserAnswer && !isCorrect) {
                    style = 'bg-danger/10 border-danger text-danger font-semibold grayscale-0 opacity-100'
                    icon = '❌'
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`px-5 py-4 rounded-xl border-2 text-sm flex justify-between items-center transition-all ${style}`}
                    >
                      <span className="flex-1">{option}</span>
                      <span>{icon}</span>
                    </div>
                  )
                })}
              </div>

              {/* Explanation Box */}
              <div className="bg-bg-subtle/80 p-5 rounded-xl border border-border-default">
                <h4 className="text-[10px] font-black uppercase text-text-muted tracking-widest mb-2 flex items-center gap-2">
                  <span>💡</span> Penjelasan AI
                </h4>
                <p className="text-text-secondary text-sm leading-relaxed italic">
                  {q.explanation}
                </p>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Summary Bottom */}
      <div className="mt-12 text-center p-10 bg-bg-subtle rounded-3xl border border-dashed border-border-strong">
        <div className="text-4xl mb-4">🏆</div>
        <h3 className="heading-3 mb-2">Terus Tingkatkan Pemahamanmmu!</h3>
        <p className="text-text-secondary mb-8 max-w-sm mx-auto">
          Setiap kesalahan adalah peluang untuk belajar lebih dalam. Kamu bisa bertanya lebih lanjut pada AI tentang pertanyaan yang sulit.
        </p>
        <Link href="/dashboard">
          <Button variant="secondary">Kembali ke Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}