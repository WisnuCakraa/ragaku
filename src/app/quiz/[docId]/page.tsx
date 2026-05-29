'use client'

import React, { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useQuiz } from '@/hooks/useQuiz'
import QuizCard from '@/components/quiz/QuizCard'
import QuizResult from '@/components/quiz/QuizResult'
import LevelBadge from '@/components/quiz/LevelBadge'
import Button from '@/components/ui/Button'
import { Document, UserProgress, QuizLevel } from '@/types'

interface QuizPageProps {
  params: Promise<{ docId: string }>
}

export default function QuizPage({ params }: QuizPageProps) {
  const { docId } = use(params)
  const [document, setDocument] = useState<Document | null>(null)
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [view, setView] = useState<'selection' | 'quiz' | 'result'>('selection')
  const [selectedLevel, setSelectedLevel] = useState<QuizLevel>('beginner')
  
  const {
    questions,
    currentIndex,
    selectedAnswer,
    isAnswered,
    score,
    isFinished,
    isLoading,
    levelUp,
    error,
    timeLeft,
    xpEarned,
    timeBonus,
    generateQuiz,
    answerQuestion,
    nextQuestion,
    resetQuiz,
    handleTimeout
  } = useQuiz()

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Document
      const { data: docData, error: docError } = await supabase
        .from('documents')
        .select('*')
        .eq('id', docId)
        .single()

      if (docError || !docData) {
        router.push('/dashboard')
        return
      }
      setDocument(docData)

      // 2. Fetch User Progress
      const { data: progData } = await supabase
        .from('user_progress')
        .select('*')
        .eq('doc_id', docId)
        .single()

      if (progData) {
        setProgress(progData)
        // Auto-select latest unlocked level
        if (progData.current_level === 'intermediate') setSelectedLevel('intermediate')
        if (progData.current_level === 'advanced') setSelectedLevel('advanced')
      }
    }

    fetchData()
  }, [docId, supabase, router])

  const handleStartQuiz = async () => {
    await generateQuiz(docId, selectedLevel)
    setView('quiz')
  }

  const handleNextLevel = async () => {
    const nextLevel = selectedLevel === 'beginner' ? 'intermediate' : 'advanced'
    setSelectedLevel(nextLevel)
    resetQuiz()
    await generateQuiz(docId, nextLevel)
    setView('quiz')
  }

  const handleRetrySameLevel = async () => {
    resetQuiz()
    await generateQuiz(docId, selectedLevel)
    setView('quiz')
  }

  useEffect(() => {
    if (view === 'quiz' && timeLeft === 0 && !isFinished) {
      handleTimeout(docId, selectedLevel)
    }
  }, [timeLeft, view, isFinished, docId, selectedLevel, handleTimeout])

  const isLevelLocked = (level: QuizLevel) => {
    if (!progress) return level !== 'beginner'
    if (level === 'beginner') return false
    if (level === 'intermediate') return progress.current_level === 'beginner' && progress.avg_score < 80
    if (level === 'advanced') return progress.current_level !== 'advanced'
    return true
  }

  if (!document) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg-base py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Selection View */}
        {view === 'selection' && (
          <div className="animate-in fade-in duration-500">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <Link href={`/chat/${docId}`} className="text-text-muted hover:text-green-primary transition-colors text-sm font-medium mb-1 inline-block">
                  ← Kembali ke Chat
                </Link>
                <h1 className="text-3xl font-bold text-text-primary">{document.title}</h1>
                <p className="text-text-secondary mt-1">Pilih level kuis untuk menguji pemahamanmu.</p>
              </div>
              <div className="hidden sm:block">
                <LevelBadge level={progress?.current_level || 'beginner'} className="scale-110" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
              {(['beginner', 'intermediate', 'advanced'] as QuizLevel[]).map((level) => {
                const locked = isLevelLocked(level)
                const active = selectedLevel === level

                return (
                  <button
                    key={level}
                    disabled={locked}
                    onClick={() => setSelectedLevel(level)}
                    className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 ${
                      active 
                        ? 'border-green-primary bg-white shadow-xl shadow-brand-primary/10 ring-4 ring-green-primary/5' 
                        : 'border-border-default bg-white/50 hover:bg-white'
                    } ${locked ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                  >
                    <div className="mb-4">
                      <LevelBadge level={level} />
                    </div>
                    <h3 className="text-lg font-bold text-text-primary capitalize mb-2">{level}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      {level === 'beginner' && 'Fokus pada konsep dasar dan definisi materi.'}
                      {level === 'intermediate' && 'Analisis hubungan antar konsep dan aplikasi.'}
                      {level === 'advanced' && 'Tingkat kesulitan tinggi, evaluasi kritis & sintesis.'}
                    </p>
                    {locked && (
                      <div className="absolute top-4 right-4 text-text-muted">
                        🔒
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex justify-center">
              <Button 
                onClick={handleStartQuiz}
                disabled={isLoading}
                loading={isLoading}
                className="px-12 py-7 text-xl font-bold shadow-xl shadow-brand-primary/20"
              >
                Mulai Kuis Sekarang
              </Button>
            </div>
          </div>
        )}

        {/* Quiz View */}
        {view === 'quiz' && (
          <div className="py-4">
            {isLoading ? (
              <div className="text-center py-20 animate-in fade-in duration-500">
                <div className="relative w-24 h-24 mx-auto mb-8">
                  <div className="absolute inset-0 border-4 border-bg-subtle rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-green-primary border-t-transparent rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-2xl">🧠</div>
                </div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">AI Sedang Meramu Soal...</h2>
                <p className="text-text-secondary">Kami menyesuaikan soal dengan level {selectedLevel}.</p>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">⚠️</div>
                <h2 className="text-xl font-bold text-red-600 mb-2">Gagal Membuat Kuis</h2>
                <p className="text-text-secondary mb-8">{error}</p>
                <Button onClick={handleRetrySameLevel}>Coba Lagi</Button>
              </div>
            ) : isFinished ? (
              <QuizResult 
                score={Math.round((score / questions.length) * 100)}
                level={selectedLevel}
                levelUp={levelUp}
                xpEarned={xpEarned}
                timeBonus={timeBonus}
                onRetry={handleRetrySameLevel}
                onNextLevel={handleNextLevel}
                docId={docId}
              />
            ) : questions.length > 0 ? (
              <QuizCard 
                question={questions[currentIndex]}
                currentIndex={currentIndex}
                total={questions.length}
                timeLeft={timeLeft}
                onAnswer={answerQuestion}
                onNext={() => nextQuestion(docId, selectedLevel)}
                selectedAnswer={selectedAnswer}
                isAnswered={isAnswered}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
