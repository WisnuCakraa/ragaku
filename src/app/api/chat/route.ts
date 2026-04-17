import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { retrieveRelevantChunks } from '@/lib/rag/retriever'
import { buildChatSystemPrompt, buildChatUserPrompt } from '@/lib/prompts/chat'

export async function POST(req: NextRequest) {
  try {
    const { docId, question, history = [] } = await req.json()

    if (!docId || !question) {
      return NextResponse.json({ error: 'Missing docId or question' }, { status: 400 })
    }

    // 1. Retrieve Context
    const chunks = await retrieveRelevantChunks(question, docId, 5)
    const context = chunks.map(c => c.content).join('\n\n')
    const sourcePages = Array.from(new Set(chunks.map(c => c.page_number)))

    // 2. Build Messages for Groq
    const messages = [
      { role: 'system' as const, content: buildChatSystemPrompt() },
      ...history.map((h: { role: string; content: string }) => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user' as const, content: buildChatUserPrompt(context, question) }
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
