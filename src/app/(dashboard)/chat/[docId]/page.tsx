'use client'

import React, { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Layers, Info, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useChat } from '@/hooks/useChat'
import ChatWindow from '@/components/chat/ChatWindow'
import ChatInput from '@/components/chat/ChatInput'
import Button from '@/components/ui/Button'
import { Document } from '@/types'

interface ChatPageProps {
  params: Promise<{ docId: string }>
}

export default function ChatPage({ params }: ChatPageProps) {
  const { docId } = use(params)
  const [document, setDocument] = useState<Document | null>(null)
  const [showPageInfo, setShowPageInfo] = useState(true)
  const { messages, isLoading, error, sendMessage, loadHistory } = useChat()
  const router = useRouter()
  const supabase = createClient()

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
    }

    fetchDocument()
    // Load chat history untuk dokumen ini dari DB (PRD V2: persistent chat)
    loadHistory(docId)
  }, [docId, supabase, router, loadHistory])

  const handleSend = (text: string) => {
    sendMessage(text, docId)
  }

  if (!document) {
    return (
      <div className="flex h-[calc(100-64px)] items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-48 bg-bg-subtle rounded mb-4"></div>
          <p className="text-text-muted text-sm">Memuat chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden -m-4 sm:-m-6 lg:-m-8 bg-bg-base">
      <header className="bg-bg-surface border-b border-border-default px-4 py-3 flex items-center justify-between shadow-sm z-10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-bg-subtle rounded-lg transition-colors text-text-muted hover:text-green-primary"
            aria-label="Kembali ke dashboard"
          >
            <ChevronLeft size={20} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-text-primary truncate">{document.title}</h1>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Mode Chat AI</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/flashcard/${docId}`}>
            <Button
              size="sm"
              className="gap-2 bg-ai-bg hover:bg-ai-bg border border-ai-border text-ai-text shadow-sm"
            >
              <Layers size={16} />
              <span className="hidden sm:inline">Flashcard</span>
            </Button>
          </Link>

          <Link href={`/quiz/${docId}`}>
            <Button
              size="sm"
              className="gap-2 bg-green-primary hover:bg-green-hover border-none text-bg-base shadow-sm"
            >
              <span className="hidden sm:inline">Mulai Quiz</span>
              <span className="sm:hidden">Quiz</span>
              <ChevronRight size={16} />
            </Button>
          </Link>
        </div>
      </header>

      {showPageInfo && (
        <div className="bg-bg-subtle border-b border-border-default px-4 py-2 text-xs text-text-secondary flex items-start gap-2 shrink-0">
          <Info size={14} className="text-text-muted shrink-0 mt-0.5" />
          <p className="flex-1">
            <strong className="text-text-primary">Catatan nomor halaman:</strong> Sitasi (Hal. X) merujuk pada urutan halaman fisik PDF (termasuk cover, daftar isi, kata pengantar), bukan nomor cetak di pojok halaman.
          </p>
          <button
            type="button"
            onClick={() => setShowPageInfo(false)}
            className="shrink-0 text-text-muted hover:text-text-primary transition-colors"
            aria-label="Tutup info"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="bg-danger-bg border-b border-danger-border px-4 py-2 text-xs text-danger-text font-medium flex items-center gap-2 shrink-0">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}
      <ChatWindow messages={messages} isLoading={isLoading} />
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  )
}