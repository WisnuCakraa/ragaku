import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { QuizQuestion, QuizLevel } from '@/types'
import { smartMatch } from '@/lib/rag/quiz-utils'

const QUIZ_TIME_LIMIT = 120
const BONUS_TIME_THRESHOLD = 90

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
  const [timeLeft, setTimeLeft] = useState(QUIZ_TIME_LIMIT)
  const [xpEarned, setXpEarned] = useState(0)
  const [timeBonus, setTimeBonus] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (questions.length > 0 && !isFinished && !isLoading) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!)
            setIsFinished(true)
            // Manual trigger save result if timeout
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [questions.length, isFinished, isLoading])

  // Save result when time runs out
  useEffect(() => {
    if (isFinished && timeLeft === 0 && questions.length > 0) {
      // Find docId and level from elsewhere or pass them
      // For now, we rely on the component calling nextQuestion or handleTimeout
    }
  }, [isFinished, timeLeft, questions.length])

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
    setTimeLeft(QUIZ_TIME_LIMIT)
    setXpEarned(0)
    setTimeBonus(0)

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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

  const answerQuestion = (answer: string) => {
    if (isAnswered) return
    
    setSelectedAnswer(answer)
    setIsAnswered(true)
    
    if (smartMatch(answer, questions[currentIndex].answer, questions[currentIndex].options)) {
      setScore((prev) => prev + 1)
    }
  }

  const nextQuestion = (docId: string, level: QuizLevel) => {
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
    const finalScore = Math.round((score / questions.length) * 100)
    
    // Calculate XP
    let baseXP = score * 50
    if (score === questions.length && questions.length > 0) {
      baseXP += 50 // Perfect score bonus
    }
    
    const bonus = (timeLeft >= BONUS_TIME_THRESHOLD && score > 0) ? 20 : 0
    const totalXP = baseXP + bonus
    
    setXpEarned(baseXP)
    setTimeBonus(bonus)

    try {
      const response = await fetch('/api/quiz/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          docId,
          level,
          score: finalScore,
          xpEarned: totalXP,
          questions,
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
    setTimeLeft(QUIZ_TIME_LIMIT)
    setXpEarned(0)
    setTimeBonus(0)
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
    generateQuiz,
    answerQuestion,
    nextQuestion,
    resetQuiz,
    handleTimeout
  }
}
