'use client'

import React, { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronLeft, Sparkles, Star, AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useQuiz } from '@/hooks/useQuiz'
import { useSessionGuard } from '@/hooks/useSessionGuard'
import QuizCard from '@/components/quiz/QuizCard'
import QuizResult from '@/components/quiz/QuizResult'
import { LeagueCard } from '@/components/molecules/LeagueCard'
import { GeneratingQuizLoader } from '@/components/organisms/GeneratingQuizLoader'
import Button from '@/components/ui/Button'
import { Document, UserProgress, QuizLevel } from '@/types'
import { getXpProgressInTier, getTierXpRange, XP_THRESHOLDS } from '@/lib/xp'

interface QuizPageProps {
  params: Promise<{ docId: string }>
}

export default function QuizPage({ params }: QuizPageProps) {
  const { docId } = use(params)
  const [document, setDocument] = useState<Document | null>(null)
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [view, setView] = useState<'selection' | 'quiz' | 'result'>('selection')
  const [selectedLevel, setSelectedLevel] = useState<QuizLevel>('beginner')
  const [loadingStep, setLoadingStep] = useState(0)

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
    isGradingEssay,
    currentEssayScore,
    currentEssayFeedback,
    generateQuiz,
    answerQuestion,
    nextQuestion,
    resetQuiz,
    handleTimeout
  } = useQuiz()

  const router = useRouter()
  const supabase = createClient()
  const { setActive } = useSessionGuard()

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

  const handleRetrySameLevel = async () => {
    resetQuiz()
    await generateQuiz(docId, selectedLevel)
    setView('quiz')
  }

  useEffect(() => {
    const isEssayQuiz = questions.some(q => q.type === 'essay')
    if (view === 'quiz' && timeLeft === 0 && !isFinished && !isEssayQuiz) {
      handleTimeout(docId, selectedLevel)
    }
  }, [timeLeft, view, isFinished, questions, docId, selectedLevel, handleTimeout])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isLoading) {

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoadingStep(0)
      interval = setInterval(() => {
        setLoadingStep((s) => Math.min(s + 1, 2))
      }, 2000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isLoading])

  // agar sidebar/logout ter-intercept dengan modal konfirmasi.
  useEffect(() => {
    setActive(view === 'quiz' && questions.length > 0 && !isFinished)
  }, [view, questions.length, isFinished, setActive])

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

  if (isLoading) {
    return <GeneratingQuizLoader fileName={document.title} currentStep={loadingStep} />
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg-base py-6 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Selection View */}
        {view === 'selection' && (
          <div className="animate-in fade-in duration-500">
            {/* Header / Top Bar */}
            <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12 sm:mb-16">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-text-muted hover:text-green-primary transition-colors self-start sm:self-auto"
              >
                <ChevronLeft size={20} />
                <span className="text-sm font-bold uppercase tracking-wider">Dashboard</span>
              </Link>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-primary flex items-center justify-center">
                  <Sparkles size={16} className="text-bg-base" />
                </div>
                <span className="font-vietnam font-bold text-xl tracking-tight text-text-primary">RAGAKU</span>
              </div>

              <div className="flex items-center gap-3 bg-bg-surface px-4 py-2 rounded-full shadow-sm border border-border-subtle self-end sm:self-auto">
                <div className="w-6 h-6 rounded-full bg-warning-bg flex items-center justify-center">
                  <Star size={12} className="text-warning-text fill-warning-text" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-text-muted uppercase tracking-widest leading-none">Total XP</span>
                  <span className="text-sm font-bold text-text-primary leading-none mt-0.5">{progress?.xp || 0}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-bg-tint overflow-hidden ml-2 border border-border-default">
                  <Image src="https://placehold.net/avatar.svg" alt="User" width={32} height={32} />
                </div>
              </div>
            </header>

            <div className="text-center mb-12 sm:mb-16">
              <h1 className="text-4xl md:text-5xl font-extrabold text-text-primary font-vietnam mb-4">
                Select Your Challenge
              </h1>
              <p className="text-text-secondary text-lg max-w-lg mx-auto">
                Choose a league to test your knowledge. Accumulate XP to unlock higher tiers and master your domain.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 sm:mb-16 max-w-5xl mx-auto px-2 sm:px-4">
              <LeagueCard
                level="beginner"
                isActive={selectedLevel === 'beginner'}
                isLocked={isLevelLocked('beginner')}
                title="Bronze League"
                description="The foundation. Perfect for beginners starting their journey."
                currentXp={getXpProgressInTier(progress?.xp || 0, 'beginner')}
                targetXp={getTierXpRange('beginner')}
                onClick={() => setSelectedLevel('beginner')}
              />
              <LeagueCard
                level="intermediate"
                isActive={selectedLevel === 'intermediate'}
                isLocked={isLevelLocked('intermediate')}
                title="Silver League"
                description="The intermediate tier. Perfect for growing experts."
                currentXp={getXpProgressInTier(progress?.xp || 0, 'intermediate')}
                targetXp={getTierXpRange('intermediate')}
                requiredXp={XP_THRESHOLDS.intermediate.min}
                onClick={() => setSelectedLevel('intermediate')}
              />
              <LeagueCard
                level="advanced"
                isActive={selectedLevel === 'advanced'}
                isLocked={isLevelLocked('advanced')}
                title="Gold League"
                description="The advanced tier. Perfect for true fundamentals."
                currentXp={getXpProgressInTier(progress?.xp || 0, 'advanced')}
                targetXp={getTierXpRange('advanced')}
                requiredXp={XP_THRESHOLDS.advanced.min}
                onClick={() => setSelectedLevel('advanced')}
              />
            </div>

            <div className="flex flex-col items-center">
              <Button
                onClick={handleStartQuiz}
                disabled={isLoading}
                loading={isLoading}
                className="px-10 py-5 text-lg font-bold rounded-full shadow-lg shadow-green-primary/20 mb-3"
              >
                Start Quiz Session
              </Button>
              <p className="text-text-muted text-sm font-medium">
                Ready to boost your score? Jump right in!
              </p>
            </div>
          </div>
        )}

        {/* Quiz View */}
        {view === 'quiz' && (
          <div className="py-4">
            {error ? (
              <div className="text-center py-20">
                <AlertTriangle size={48} className="text-danger-text mx-auto mb-4" />
                <h2 className="text-xl font-bold text-danger-text mb-2">Gagal Membuat Kuis</h2>
                <p className="text-text-secondary mb-8">{error}</p>
                <Button onClick={handleRetrySameLevel}>Coba Lagi</Button>
              </div>
            ) : isFinished ? ((() => {
              const isEssayQuiz = questions.some(q => q.type === 'essay')
              const mcScore = Math.round((score / questions.length) * 100)
              return (
                <QuizResult
                  score={isEssayQuiz ? 0 : mcScore}
                  level={selectedLevel}
                  levelUp={levelUp}
                  xpEarned={xpEarned}
                  timeBonus={timeBonus}
                  onRetry={handleRetrySameLevel}
                  totalQuestions={questions.length}
                  correctAnswers={isEssayQuiz ? 0 : score}
                  isEssay={isEssayQuiz}
                  questions={questions}
                />
              )
            })()
            ) : questions.length > 0 ? (
              <QuizCard
                question={questions[currentIndex]}
                currentIndex={currentIndex}
                total={questions.length}
                level={selectedLevel}
                timeLeft={timeLeft}
                onAnswer={answerQuestion}
                onNext={() => nextQuestion(docId, selectedLevel)}
                selectedAnswer={selectedAnswer}
                isAnswered={isAnswered}
                isGradingEssay={isGradingEssay}
                essayScore={currentEssayScore}
                essayFeedback={currentEssayFeedback}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}