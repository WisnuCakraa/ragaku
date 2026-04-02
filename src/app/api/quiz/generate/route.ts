import { NextRequest, NextResponse } from 'next/server'
import { groq, MODEL } from '@/lib/groq'
import { createAdminClient } from '@/lib/supabase/server'
import { buildQuizPrompt } from '@/lib/prompts/quiz'
import { QuizLevel } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { docId, level } = await req.json()

    if (!docId || !level) {
      return NextResponse.json({ error: 'Missing docId or level' }, { status: 400 })
    }

    // Use admin client to read document_chunks (bypasses RLS for server-side reads)
    const supabase = createAdminClient()

    // 1. Get all chunks for the document
    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select('content')
      .eq('doc_id', docId)

    if (chunksError || !chunks || chunks.length === 0) {
      return NextResponse.json({ error: 'Failed to retrieve document content' }, { status: 500 })
    }

    // 2. Pick random 5-8 chunks for variety
    const numChunks = Math.min(chunks.length, Math.floor(Math.random() * 4) + 5)
    const shuffled = [...chunks].sort(() => 0.5 - Math.random())
    const context = shuffled.slice(0, numChunks).map(c => c.content).join('\n\n')

    // 3. Generate Quiz with Retry Logic
    let attempts = 0
    let questions = null

    while (attempts < 2) {
      try {
        const prompt = buildQuizPrompt(context, level as QuizLevel)
        
        // console.log('--- START ---')
        // console.log(prompt)
        // console.log('--- END ---')
        const completion = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: MODEL,
          temperature: 0.7,
          response_format: { type: 'json_object' }
        })

        const content = completion.choices[0].message.content || '{}'
        const parsed = JSON.parse(content)
        
        if (parsed.questions && Array.isArray(parsed.questions)) {
          questions = parsed.questions
          break
        }
      } catch (err) {
        console.error(`Attempt ${attempts + 1} failed:`, err)
      }
      attempts++
    }

    if (!questions) {
      return NextResponse.json({ error: 'Failed to generate a valid quiz' }, { status: 500 })
    }

    return NextResponse.json({ questions })

  } catch (error) {
    console.error('Quiz Generate API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
