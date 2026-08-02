'use client'

import { useState } from 'react'
import { Flashcard } from '@/types'

const XP_PER_CARD = 5

export const useFlashcard = () => {
  const [cards, setCards] = useState<Flashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [memorizedCount, setMemorizedCount] = useState(0)
  const [isFinished, setIsFinished] = useState(false)

  const generateCards = async (docId: string, count = 10) => {
    setIsLoading(true)
    setError(null)
    setCards([])
    setCurrentIndex(0)
    setIsFlipped(false)
    setMemorizedCount(0)
    setIsFinished(false)

    try {
      const response = await fetch('/api/flashcard/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docId, count }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal membuat flashcard.')
      }

      const data = await response.json()
      setCards(data.cards)
    } catch (err) {
      console.error('Flashcard generation error:', err)
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat flashcard.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const flipCard = () => {
    setIsFlipped((prev) => !prev)
  }

  /**
   * Tandai kartu sebagai "Sudah Hafal" → dapat +5 XP ke flashcard_xp.
   * XP ini TIDAK menaikkan level kuis (kolom terpisah).
   */
  const markMemorized = async (docId: string) => {
    setMemorizedCount((prev) => prev + 1)

    try {
      await fetch('/api/flashcard/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docId, xpEarned: XP_PER_CARD }),
      })
    } catch (err) {
      console.error('Failed to save flashcard XP:', err)
    }
  }

  const nextCard = async (docId: string, memorized: boolean) => {
    if (memorized) {
      await markMemorized(docId)
    }

    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      setIsFlipped(false)
    } else {
      setIsFinished(true)
    }
  }

  const reset = () => {
    setCards([])
    setCurrentIndex(0)
    setIsFlipped(false)
    setMemorizedCount(0)
    setIsFinished(false)
    setError(null)
  }

  return {
    cards,
    currentIndex,
    isFlipped,
    isLoading,
    error,
    memorizedCount,
    isFinished,
    xpEarned: memorizedCount * XP_PER_CARD,
    generateCards,
    flipCard,
    nextCard,
    reset,
  }
}