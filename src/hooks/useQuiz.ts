'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { QuizQuestion, QuizLevel } from '@/types'
import { smartMatch } from '@/lib/rag/quiz-utils'

export const QUIZ_CONFIG: Record<QuizLevel, { timeLimit: number; bonusThreshold: number }> = {
  beginner: { timeLimit: 120, bonusThreshold: 30 },
  intermediate: { timeLimit: 180, bonusThreshold: 45 },
  advanced: { timeLimit: 0, bonusThreshold: 0 }, // essay: no timer
}

/** Calculates XP for an essay question based on score + Mastery Bonus */
function calcEssayXP(essayScore: number): number {
  let bonus = 0
  if (essayScore >= 95) bonus = 25
  else if (essayScore >= 80) bonus = 15
  return essayScore + bonus
}

export const useQuiz = () => {
  const router = useRouter()
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [levelUp, setLevelUp] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Gamification states
  const [timeLeft, setTimeLeft] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)
  const [timeBonus, setTimeBonus] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Essay-specific states
  const [isGradingEssay, setIsGradingEssay] = useState(false)
  const [currentEssayScore, setCurrentEssayScore] = useState<number | undefined>(undefined)
  const [currentEssayFeedback, setCurrentEssayFeedback] = useState<string | undefined>(undefined)

  // Keep a mutable ref to questions so saveResult can read latest values
  const questionsRef = useRef<QuizQuestion[]>([])
  useEffect(() => {
    questionsRef.current = questions
  }, [questions])

  useEffect(() => {
    const isEssayQuiz = questions.some((q) => q.type === 'essay')
    // Disable timer completely for essay quizzes so student can write without timeout
    if (questions.length > 0 && !isFinished && !isLoading && !isEssayQuiz) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev: number) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!)
            setIsFinished(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [questions, isFinished, isLoading])

  const generateQuiz = async (docId: string, level: QuizLevel) => {
    setIsLoading(true)
    setError(null)
    setQuestions([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setIsAnswered(false)
    setScore(0)
    setIsFinished(false)
    setLevelUp(false)
    const config = QUIZ_CONFIG[level] || QUIZ_CONFIG.beginner
    setTimeLeft(config.timeLimit)
    setXpEarned(0)
    setTimeBonus(0)
    setCurrentEssayScore(undefined)
    setCurrentEssayFeedback(undefined)

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docId, level }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal membuat kuis.')
      }

      const data = await response.json()
      setQuestions(data.questions)
    } catch (err: unknown) {
      console.error('Quiz generation error:', err)
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat kuis.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const answerQuestion = async (answer: string) => {
    if (isAnswered || isGradingEssay) return

    const currentQuestion = questions[currentIndex]

    if (currentQuestion.type === 'essay') {
      setIsGradingEssay(true)
      setSelectedAnswer(answer)

      try {
        const res = await fetch('/api/quiz/grade-essay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: currentQuestion.question,
            studentAnswer: answer,
            scoringRubric: currentQuestion.scoringRubric ?? [],
            keyPoints: currentQuestion.keyPoints ?? [],
          }),
        })

        if (!res.ok) throw new Error('Grading API error')

        const { score: essayScore, feedback, criteriaBreakdown } = await res.json()

        setQuestions((prev) => {
          const updated = [...prev]
          updated[currentIndex] = {
            ...updated[currentIndex],
            studentAnswer: answer,
            essayScore,
            essayFeedback: feedback,
            criteriaBreakdown,
          }
          return updated
        })

        setCurrentEssayScore(essayScore)
        setCurrentEssayFeedback(feedback)
        setScore((prev) => prev + calcEssayXP(essayScore))
      } catch (err) {
        console.error('Essay grading failed:', err)
        setCurrentEssayFeedback('Maaf, penilaian esai gagal. Kamu tetap dapat melanjutkan kuis.')
        setQuestions((prev) => {
          const updated = [...prev]
          updated[currentIndex] = { ...updated[currentIndex], essayScore: 0 }
          return updated
        })
      } finally {
        setIsAnswered(true)
        setIsGradingEssay(false)
      }
    } else {
      setSelectedAnswer(answer)
      setIsAnswered(true)
      setCurrentEssayScore(undefined)
      setCurrentEssayFeedback(undefined)

      if (smartMatch(answer, currentQuestion.answer ?? '', currentQuestion.options ?? [])) {
        setScore((prev) => prev + 1)
      }
    }
  }

  const nextQuestion = (docId: string, level: QuizLevel) => {
    setCurrentEssayScore(undefined)
    setCurrentEssayFeedback(undefined)

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setIsAnswered(false)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
      setIsFinished(true)
      saveResult(docId, level)
    }
  }

  const saveResult = async (docId: string, level: QuizLevel) => {
    const latestQuestions = questionsRef.current
    const isEssayQuiz = latestQuestions.some((q) => q.type === 'essay')

    let baseXP = 0
    let finalScore = 0

    if (isEssayQuiz) {
      baseXP = score
      const totalEssayScore = latestQuestions.reduce((sum, q) => sum + (q.essayScore ?? 0), 0)
      finalScore = latestQuestions.length > 0 ? Math.round(totalEssayScore / latestQuestions.length) : 0
    } else {
      finalScore = Math.round((score / latestQuestions.length) * 100)
      baseXP = score * 50
      if (score === latestQuestions.length && latestQuestions.length > 0) {
        baseXP += 50
      }
    }

    const config = QUIZ_CONFIG[level] || QUIZ_CONFIG.beginner
    const bonus = (!isEssayQuiz && timeLeft >= config.bonusThreshold && score > 0) ? 20 : 0
    const totalXP = baseXP + bonus

    setXpEarned(baseXP)
    setTimeBonus(bonus)

    try {
      const response = await fetch('/api/quiz/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docId,
          level,
          score: finalScore,
          xpEarned: totalXP,
          questions: latestQuestions,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setLevelUp(data.levelUp || false)
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to save quiz result:', err)
    }
  }

  const resetQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setQuestions([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setIsAnswered(false)
    setScore(0)
    setIsFinished(false)
    setLevelUp(false)
    setError(null)
    setTimeLeft(0)
    setXpEarned(0)
    setTimeBonus(0)
    setCurrentEssayScore(undefined)
    setCurrentEssayFeedback(undefined)
  }

  const handleTimeout = (docId: string, level: QuizLevel) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setIsFinished(true)
    saveResult(docId, level)
  }

  return {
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
    handleTimeout,
  }
}
