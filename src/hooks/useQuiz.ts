import { useState } from 'react'
import { QuizQuestion, QuizLevel } from '@/types'
import { smartMatch } from '@/lib/rag/quiz-utils'

export const useQuiz = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [levelUp, setLevelUp] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      setIsFinished(true)
      saveResult(docId, level)
    }
  }

  const saveResult = async (docId: string, level: QuizLevel) => {
    const finalScore = Math.round((score / questions.length) * 100)
    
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
          questions, // Optional: backend might save the questions too
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setLevelUp(data.levelUp || false)
      }
    } catch (err) {
      console.error('Failed to save quiz result:', err)
    }
  }

  const resetQuiz = () => {
    setQuestions([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setIsAnswered(false)
    setScore(0)
    setIsFinished(false)
    setLevelUp(false)
    setError(null)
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
    generateQuiz,
    answerQuestion,
    nextQuestion,
    resetQuiz,
  }
}
