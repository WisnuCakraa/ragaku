'use client'

import React, { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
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
  const [isNavigating, setIsNavigating] = useState(false)
  const { messages, isLoading, error, sendMessage } = useChat()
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
  }, [docId, supabase, router])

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
    <div className="flex flex-col h-[calc(100vh-64px)] bg-bg-base">
      {/* Header */}
      <header className="bg-white border-b border-border-default px-4 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3 min-w-0">
          <Link 
            href="/dashboard" 
            className="p-2 hover:bg-bg-subtle rounded-lg transition-colors text-text-muted hover:text-green-primary"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-text-primary truncate">{document.title}</h1>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Mode Chat AI</p>
          </div>
        </div>
        
        <Link href={`/quiz/${docId}`}>
          <Button 
            size="sm" 
            className="gap-2 bg-orange-500 hover:bg-orange-600 border-none text-white shadow-sm"
          >
            <span>Mulai Quiz</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </Button>
        </Link>
      </header>

      {/* error banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-100 px-4 py-2 text-xs text-red-600 font-medium flex items-center gap-2">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Main Chat Area */}
      <ChatWindow messages={messages} isLoading={isLoading} />

      {/* Footer / Input */}
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  )
}
