'use client'

import React from 'react'
import { Check, X, RotateCcw, Sparkles, ChevronLeft } from 'lucide-react'
import { Flashcard } from '@/types'
import Button from '@/components/ui/Button'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface FlashcardViewerProps {
  cards: Flashcard[]
  currentIndex: number
  isFlipped: boolean
  onFlip: () => void
  onNext: (memorized: boolean) => void
}

const FlashcardViewer: React.FC<FlashcardViewerProps> = ({
  cards,
  currentIndex,
  isFlipped,
  onFlip,
  onNext,
}) => {
  const card = cards[currentIndex]
  const progress = ((currentIndex + 1) / cards.length) * 100

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Progress Header */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-bold text-text-secondary">
          Kartu {currentIndex + 1} dari {cards.length}
        </span>
        <span className="text-sm font-bold text-green-primary">{Math.round(progress)}% Selesai</span>
      </div>
      <div className="h-2 w-full bg-border-subtle rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-green-primary rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Flip Card */}
      <div
        className="relative w-full h-[400px] cursor-pointer mb-8"
        style={{ perspective: '1000px' }}
        onClick={onFlip}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* Front — Pertanyaan */}
          <div
            className="absolute inset-0 bg-bg-surface rounded-3xl border-2 border-border-default shadow-md flex flex-col items-center justify-center p-8 text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className="w-12 h-12 rounded-2xl bg-ai-bg border border-ai-border flex items-center justify-center mb-6">
              <Sparkles size={20} className="text-ai-accent" />
            </div>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-4">Pertanyaan</p>
            <div className="text-xl sm:text-2xl font-bold text-text-primary leading-relaxed overflow-y-auto max-h-[200px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {card.front}
              </ReactMarkdown>
            </div>
            <p className="text-xs text-text-muted mt-6 animate-pulse">Klik untuk melihat jawaban</p>
          </div>

          {/* Back — Jawaban */}
          <div
            className="absolute inset-0 bg-green-ghost rounded-3xl border-2 border-green-primary shadow-md flex flex-col items-center justify-center p-8 text-center"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="w-12 h-12 rounded-2xl bg-green-primary flex items-center justify-center mb-6">
              <Check size={20} className="text-bg-base" strokeWidth={3} />
            </div>
            <p className="text-[10px] font-bold text-green-pressed uppercase tracking-widest mb-4">Jawaban</p>
            <div className="text-base sm:text-lg text-text-primary leading-relaxed overflow-y-auto max-h-[200px] font-medium">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {card.back}
              </ReactMarkdown>
            </div>
            <p className="text-xs text-text-muted mt-6">Klik untuk kembali ke pertanyaan</p>
          </div>
        </div>
      </div>

      {/* Action Buttons — muncul setelah card di-flip */}
      {isFlipped && (
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Button
            onClick={() => onNext(false)}
            className="flex-1 py-4 bg-danger-bg hover:bg-danger-bg border border-danger-border text-danger-text font-bold rounded-full gap-2"
          >
            <X size={18} />
            Belum Hafal
          </Button>
          <Button
            onClick={() => onNext(true)}
            className="flex-1 py-4 bg-success-bg hover:bg-success-bg border border-success-border text-success-text font-bold rounded-full gap-2"
          >
            <Check size={18} />
            Sudah Hafal (+5 XP)
          </Button>
        </div>
      )}
    </div>
  )
}

interface FlashcardResultProps {
  total: number
  memorized: number
  xpEarned: number
  onRestart: () => void
  onBackToChat: () => void
}

export function FlashcardResult({ total, memorized, xpEarned, onRestart, onBackToChat }: FlashcardResultProps) {
  const pct = total > 0 ? Math.round((memorized / total) * 100) : 0

  return (
    <div className="w-full max-w-2xl mx-auto text-center py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-20 h-20 rounded-full bg-green-ghost flex items-center justify-center mx-auto mb-6 border-2 border-green-primary">
        <Sparkles size={36} className="text-green-primary" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary mb-3 font-vietnam">
        Sesi Hafalan Selesai!
      </h2>
      <p className="text-text-secondary mb-8">
        Kamu menghafal {memorized} dari {total} kartu.
      </p>

      <div className="bg-bg-surface rounded-3xl border border-border-subtle shadow-sm p-6 mb-8 max-w-md mx-auto">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-bold text-text-secondary">Tingkat hafalan</span>
          <span className="text-2xl font-black text-green-primary">{pct}%</span>
        </div>
        <div className="h-3 w-full bg-border-subtle rounded-full overflow-hidden mb-4">
          <div className="h-full bg-green-primary rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-green-primary">
          <Sparkles size={16} />
          +{xpEarned} Flashcard XP
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={onRestart} className="py-4 px-8 bg-bg-surface border border-border-default text-text-primary font-bold rounded-full gap-2 hover:bg-bg-subtle">
          <RotateCcw size={18} />
          Latihan Lagi
        </Button>
        <Button onClick={onBackToChat} className="py-4 px-8 bg-green-primary hover:bg-green-hover text-bg-base font-bold rounded-full gap-2">
          <ChevronLeft size={18} />
          Kembali
        </Button>
      </div>
    </div>
  )
}

export default FlashcardViewer