import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { retrieveRelevantChunks } from '@/lib/rag/retriever'
import { buildChatSystemPrompt, buildChatUserPrompt } from '@/lib/prompts/chat'
import { checkQuery } from '@/lib/gatekeeper'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const { docId, question, history = [] } = await req.json()

    if (!docId || !question) {
      return NextResponse.json({ error: 'Missing docId or question' }, { status: 400 })
    }

    // Auth check — dapatkan user dari sesi
    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 0. GateKeeper — block prompt injection attempts (zero cost, zero latency)
    const gatekeeperResult = checkQuery(question)
    if (gatekeeperResult.blocked) {
      return NextResponse.json({
        answer: gatekeeperResult.message,
        source_pages: [],
        blocked: true,
      })
    }

    // 1. Retrieve Context (top-8 chunks for richer context)
    const chunks = await retrieveRelevantChunks(question, docId, 8)
    const sourcePages = Array.from(new Set(chunks.map(c => c.page_number)))

    // 2. Build Messages — pass chunks with page_number so the prompt
    //    can inject [Halaman X] markers for accurate citations.
    const messages = [
      { role: 'system' as const, content: buildChatSystemPrompt() },
      ...history.map((h: { role: string; content: string }) => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      {
        role: 'user' as const, content: buildChatUserPrompt(
          chunks.map(c => ({ content: c.content, pageNumber: c.page_number })),
          question
        )
      }
    ]

    // 3. Call AI
    const answer = await generateChatCompletion(messages)

    // Jika AI menyatakan informasi tidak ditemukan dalam dokumen,
    // kosongkan source_pages agar badge sitasi tidak muncul (kontradiktif).
    const NOT_FOUND_SIGNALS = [
      'tidak ditemukan dalam dokumen',
      'not found in the document',
      'informasi tersebut tidak',
      'tidak ada dalam dokumen',
      'tidak terdapat dalam dokumen',
    ]
    const isNotFound = NOT_FOUND_SIGNALS.some((signal) =>
      answer?.toLowerCase().includes(signal.toLowerCase())
    )
    const finalSourcePages = isNotFound ? [] : sourcePages

    // 4. Persist chat history ke DB (admin client bypass RLS)
    //    Simpan pesan user + AI bersamaan; kalau gagal, chat tetap berfungsi.
    try {
      const admin = createAdminClient()
      await admin.from('chat_messages').insert([
        {
          user_id: user.id,
          doc_id: docId,
          role: 'user',
          content: question,
        },
        {
          user_id: user.id,
          doc_id: docId,
          role: 'assistant',
          content: answer,
          source_pages: finalSourcePages,
        },
      ])
    } catch (persistError) {
      // Jangan gagalkan response hanya karena gagal simpan history
      console.error('Failed to persist chat messages:', persistError)
    }

    return NextResponse.json({
      answer,
      source_pages: finalSourcePages
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
