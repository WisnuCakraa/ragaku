'use client'

import React, { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Layers, Sparkles, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useFlashcard } from '@/hooks/useFlashcard'
import { useSessionGuard } from '@/hooks/useSessionGuard'
import FlashcardViewer, { FlashcardResult } from '@/components/flashcard/FlashcardViewer'
import Button from '@/components/ui/Button'
import { Document } from '@/types'

interface FlashcardPageProps {
  params: Promise<{ docId: string }>
}

export default function FlashcardPage({ params }: FlashcardPageProps) {
  const { docId } = use(params)
  const [document, setDocument] = useState<Document | null>(null)
  const {
    cards,
    currentIndex,
    isFlipped,
    isLoading,
    error,
    memorizedCount,
    isFinished,
    xpEarned,
    generateCards,
    flipCard,
    nextCard,
    reset,
  } = useFlashcard()
  const router = useRouter()
  const supabase = createClient()
  const { setActive } = useSessionGuard()

  useEffect(() => {
    const fetchDocument = async () => {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', docId)
        .single()

      if (error || !data) {
        console.error('Error fetching document:', error)
        router.push('/dashboard')
        return
      }

      setDocument(data)
      // Generate flashcards otomatis saat halaman dibuka
      generateCards(docId, 10)
    }

    fetchDocument()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId])

  // agar sidebar/logout ter-intercept dengan modal konfirmasi.
  useEffect(() => {
    setActive(cards.length > 0 && !isFinished && !isLoading)
  }, [cards.length, isFinished, isLoading, setActive])

  if (!document) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-48 bg-bg-subtle rounded mb-4"></div>
          <p className="text-text-muted text-sm">Memuat flashcard...</p>
        </div>
      </div>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-ai-bg border border-ai-border flex items-center justify-center animate-pulse">
            <Layers size={28} className="text-ai-accent" />
          </div>
          <p className="text-text-secondary font-medium">AI sedang membuat kartu hafalan...</p>
          <p className="text-text-muted text-xs">Mengambil materi dari dokumen kamu</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-danger-bg border border-danger-border flex items-center justify-center mx-auto mb-4">
            <X size={28} className="text-danger-text" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Gagal membuat flashcard</h2>
          <p className="text-text-secondary text-sm mb-6">{error}</p>
          <Button
            onClick={() => generateCards(docId, 10)}
            className="bg-green-primary hover:bg-green-hover text-bg-base font-bold rounded-full px-6 py-3"
          >
            Coba Lagi
          </Button>
        </div>
      </div>
    )
  }

  // Result screen
  if (isFinished) {
    return (
      <div className="py-8">
        <FlashcardResult
          total={cards.length}
          memorized={memorizedCount}
          xpEarned={xpEarned}
          onRestart={() => {
            reset()
            generateCards(docId, 10)
          }}
          onBackToChat={() => router.push(`/chat/${docId}`)}
        />
      </div>
    )
  }

  // Active flashcard session
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-8">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push(`/chat/${docId}`)}
            className="p-2 hover:bg-bg-subtle rounded-lg transition-colors text-text-muted hover:text-green-primary shrink-0"
            aria-label="Kembali"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-text-primary truncate">{document.title}</h1>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold flex items-center gap-1">
              <Layers size={10} />
              Mode Flashcard Hafalan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-green-ghost px-3 py-1.5 rounded-full border border-green-primary/30 shrink-0">
          <Sparkles size={14} className="text-green-primary" />
          <span className="text-xs font-bold text-green-pressed">+{xpEarned} XP</span>
        </div>
      </header>

      {/* Flashcard Viewer */}
      {cards.length > 0 && (
        <FlashcardViewer
          cards={cards}
          currentIndex={currentIndex}
          isFlipped={isFlipped}
          onFlip={flipCard}
          onNext={(memorized) => nextCard(docId, memorized)}
        />
      )}
    </div>
  )
}