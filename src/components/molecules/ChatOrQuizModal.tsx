'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { MessageSquare, FileQuestion } from 'lucide-react'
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton={false} // mockup has no X close button in top right, uses cancel bottom text
      size="lg"
      className="max-w-2xl"
    >
      {/* Title & Description matched from mockup */}
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary font-vietnam mb-3 tracking-tight">
          Choose Chat or Quiz
        </h2>
        <p className="text-sm font-medium text-text-secondary font-jakarta">
          How would you like to proceed with <span className="text-green-primary font-bold">{document.title}</span>?
        </p>
      </div>

      {/* Grid of Choices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-lg mb-8">
        {/* Chat Option Card */}
        <div
          onClick={handleStartChat}
          className="flex flex-col items-center justify-center p-8 rounded-[24px] bg-bg-subtle border border-border-subtle cursor-pointer hover:bg-bg-tint hover:-translate-y-1 hover:shadow-md transition-all duration-150 text-center group"
        >
          {/* Floating Icon Box */}
          <div className="w-14 h-14 rounded-2xl bg-bg-surface flex items-center justify-center shadow-xs border border-border-subtle group-hover:scale-105 transition-transform duration-150 mb-5">
            <MessageSquare size={24} className="text-text-primary" />
          </div>
          
          <h3 className="text-base font-extrabold text-text-primary font-jakarta mb-2">
            Start RAG Chat
          </h3>
          <p className="text-xs font-semibold text-text-secondary leading-relaxed max-w-[180px]">
            Ask complex questions and get instant, cited answers from your file.
          </p>
        </div>

        {/* Quiz Option Card */}
        <div
          onClick={handleStartQuiz}
          className="flex flex-col items-center justify-center p-8 rounded-[24px] bg-bg-subtle border border-border-subtle cursor-pointer hover:bg-bg-tint hover:-translate-y-1 hover:shadow-md transition-all duration-150 text-center group"
        >
          {/* Floating Icon Box */}
          <div className="w-14 h-14 rounded-2xl bg-bg-surface flex items-center justify-center shadow-xs border border-border-subtle group-hover:scale-105 transition-transform duration-150 mb-5">
            <FileQuestion size={24} className="text-text-primary" />
          </div>
          
          <h3 className="text-base font-extrabold text-text-primary font-jakarta mb-2">
            Take Adaptive Quiz
          </h3>
          <p className="text-xs font-semibold text-text-secondary leading-relaxed max-w-[180px]">
            Test your knowledge with AI-generated questions tailored to you.
          </p>
        </div>
      </div>

      {/* Cancel and Return Button */}
      <button
        onClick={onClose}
        className="flex items-center gap-1.5 text-xs font-extrabold text-text-muted hover:text-text-primary tracking-widest uppercase transition-colors duration-150 font-jakarta cursor-pointer"
      >
        <span>✕</span>
        <span>Cancel and Return</span>
      </button>
    </Modal>
  )
}
