import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { retrieveRelevantChunks } from '@/lib/rag/retriever'
import { buildChatSystemPrompt, buildChatUserPrompt } from '@/lib/prompts/chat'
import { checkQuery } from '@/lib/gatekeeper'

export async function POST(req: NextRequest) {
  try {
    const { docId, question, history = [] } = await req.json()

    if (!docId || !question) {
      return NextResponse.json({ error: 'Missing docId or question' }, { status: 400 })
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

    return NextResponse.json({
      answer,
      source_pages: sourcePages
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
