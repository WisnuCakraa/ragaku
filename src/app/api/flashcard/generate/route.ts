import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { buildFlashcardPrompt } from '@/lib/prompts/flashcard'
import { Flashcard } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { docId, count = 10 } = await req.json()

    if (!docId) {
      return NextResponse.json({ error: 'Missing docId' }, { status: 400 })
    }

    // Auth check
    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Ambil chunk dokumen (admin client bypass RLS untuk server-side read)
    const admin = createAdminClient()
    const { data: chunks, error: chunksError } = await admin
      .from('document_chunks')
      .select('content')
      .eq('doc_id', docId)

    if (chunksError || !chunks || chunks.length === 0) {
      return NextResponse.json({ error: 'Failed to retrieve document content' }, { status: 500 })
    }

    // 2. Ambil 8-10 chunk acak untuk variasi konteks
    const numChunks = Math.min(chunks.length, Math.floor(Math.random() * 3) + 8)
    const shuffled = [...chunks].sort(() => 0.5 - Math.random())
    const context = shuffled.slice(0, numChunks).map(c => c.content).join('\n\n')

    // 3. Generate flashcards dengan retry (maks 2 percobaan)
    let attempts = 0
    let cards: Flashcard[] | null = null

    while (attempts < 2) {
      try {
        const prompt = buildFlashcardPrompt(context, count)
        const content = await generateChatCompletion(
          [{ role: 'user', content: prompt }],
          { temperature: 0.7, jsonMode: true }
        )
        const parsed = JSON.parse(content || '{}')

        if (parsed.cards && Array.isArray(parsed.cards)) {
          // Normalisasi: pastikan ada id, front, back
          cards = parsed.cards.map((c: { front?: string; back?: string }, idx: number) => ({
            id: `card-${Date.now()}-${idx}`,
            front: c.front ?? '',
            back: c.back ?? '',
          })).filter((c: Flashcard) => c.front && c.back)

          if (cards!.length > 0) break
        }
      } catch (err) {
        console.error(`Flashcard attempt ${attempts + 1} failed:`, err)
      }
      attempts++
    }

    if (!cards || cards.length === 0) {
      return NextResponse.json({ error: 'Failed to generate flashcards' }, { status: 500 })
    }

    return NextResponse.json({ cards: cards as Flashcard[] })

  } catch (error) {
    console.error('Flashcard Generate API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}