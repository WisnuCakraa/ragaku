'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { MessageSquare, FileQuestion, Layers, ArrowRight } from 'lucide-react'
import Modal from './Modal'
import { Document } from '@/types'

interface ChatOrQuizModalProps {
  isOpen: boolean
  onClose: () => void
  document: Document | null
}

export default function ChatOrQuizModal({ isOpen, onClose, document }: ChatOrQuizModalProps) {
  const router = useRouter()

  if (!document) return null

  const handleStartChat = () => {
    onClose()
    router.push(`/chat/${document.id}`)
  }

  const handleStartQuiz = () => {
    onClose()
    router.push(`/quiz/${document.id}`)
  }

  const handleStartFlashcard = () => {
    onClose()
    router.push(`/flashcard/${document.id}`)
  }

  const options = [
    {
      id: 'chat',
      label: 'Chat AI',
      icon: MessageSquare,
      description: 'Tanya jawab dengan AI dan dapatkan jawaban akurat dengan sumber halaman.',
      onClick: handleStartChat,
    },
    {
      id: 'flashcard',
      label: 'Flashcard Hafalan',
      icon: Layers,
      description: 'Latihan hafalan santai dengan kartu tanya-jawab interaktif.',
      onClick: handleStartFlashcard,
    },
    {
      id: 'quiz',
      label: 'Kuis Adaptif',
      icon: FileQuestion,
      description: 'Uji pemahaman dengan soal adaptif dan naik level Bronze → Gold.',
      onClick: handleStartQuiz,
    },
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={false}
      size="md"
      className="max-w-md"
    >
      {/* Title & Description */}
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary font-vietnam mb-2 tracking-tight">
          Pilih Mode Belajar
        </h2>
        <p className="text-sm text-text-secondary font-jakarta line-clamp-2">
          <span className="text-green-primary font-bold">{document.title}</span>
        </p>
      </div>

      {/* Horizontal List of Choices */}
      <div className="flex flex-col gap-3 mb-6">
        {options.map((opt) => {
          const Icon = opt.icon
          return (
            <button
              key={opt.id}
              onClick={opt.onClick}
              className="group flex items-center gap-4 p-4 rounded-2xl bg-bg-subtle border border-border-subtle hover:bg-bg-tint hover:border-green-primary/40 hover:shadow-sm transition-all duration-150 text-left"
            >
              {/* Icon */}
              <div className="w-11 h-11 rounded-xl bg-bg-surface flex items-center justify-center shadow-xs border border-border-subtle group-hover:scale-105 group-hover:border-green-primary/30 transition-transform duration-150 shrink-0">
                <Icon size={20} className="text-text-primary group-hover:text-green-primary transition-colors" />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-text-primary font-jakarta mb-0.5">
                  {opt.label}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {opt.description}
                </p>
              </div>

              {/* Arrow */}
              <ArrowRight size={16} className="text-text-muted group-hover:text-green-primary group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          )
        })}
      </div>

      {/* Cancel Button */}
      <button
        onClick={onClose}
        className="w-full py-2.5 text-xs font-bold text-text-muted hover:text-text-primary tracking-widest uppercase transition-colors duration-150 font-jakarta cursor-pointer border-t border-border-subtle"
      >
        Batal
      </button>
    </Modal>
  )
}