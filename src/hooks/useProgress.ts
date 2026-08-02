'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { UserProgress } from '@/types'

export interface QuizHistoryItem {
  id: string
  doc_id: string
  user_id: string
  level: string
  score: number
  questions: unknown
  created_at: string
  documents: {
    title: string
  }
}

export const useProgress = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('quiz_history')
        .select(`
          *,
          documents (
            title
          )
        `)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      return data as QuizHistoryItem[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.'
      setError(message)
      return []
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const fetchAllProgress = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('user_progress')
        .select(`
          *,
          documents (
            title
          )
        `)

      if (fetchError) throw fetchError
      return data as (UserProgress & { documents: { title: string } })[]
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.'
      setError(message)
      return []
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const fetchProgressByDoc = useCallback(async (docId: string) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('doc_id', docId)
        .single()

      if (fetchError && fetchError.code !== 'PGRST116') throw fetchError
      return data as UserProgress | null
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [supabase])

  return {
    loading,
    error,
    fetchHistory,
    fetchAllProgress,
    fetchProgressByDoc
  }
}