'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ChatMessage } from '@/types'

export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Load chat history untuk dokumen tertentu dari database.
   * Dipanggil saat halaman chat pertama kali dibuka supaya percakapan
   * sebelumnya tetap terlihat (fitur persisten sesuai PRD V2).
   */
  const loadHistory = useCallback(async (docId: string) => {
    try {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from('chat_messages')
        .select('id, role, content, source_pages, created_at')
        .eq('doc_id', docId)
        .order('created_at', { ascending: true })

      if (fetchError) {
        console.error('Failed to load chat history:', fetchError)
        return
      }

      if (data && data.length > 0) {
        const history: ChatMessage[] = data.map((row) => ({
          id: row.id,
          role: row.role as 'user' | 'assistant',
          content: row.content,
          source_pages: row.source_pages ?? undefined,
        }))
        setMessages(history)
      }
    } catch (err) {
      console.error('Load history error:', err)
    }
  }, [])

  const sendMessage = async (question: string, docId: string) => {
    if (!question.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      const history = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }))

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          docId,
          question,
          history,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to send message')
      }

      const data = await response.json()

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer,
        source_pages: data.source_pages,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      console.error('Chat error:', err)
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi AI.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([])
    setError(null)
  }

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    loadHistory,
  }
}