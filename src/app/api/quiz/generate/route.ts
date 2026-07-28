import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { createAdminClient } from '@/lib/supabase/server'
import { buildQuizPrompt } from '@/lib/prompts/quiz'
import { QuizLevel, QuizQuestion } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { docId, level, subject, count = 5, maxEssayCount = 2 } = await req.json()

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
    let questions: QuizQuestion[] | null = null

    while (attempts < 2) {
      try {
        const prompt = buildQuizPrompt(
          context,
          level as QuizLevel,
          count,
          subject,
          maxEssayCount
        )

        const content = await generateChatCompletion(
          [{ role: 'user', content: prompt }],
          { temperature: 0.7, jsonMode: true }
        )
        const parsed = JSON.parse(content || '{}')

        if (parsed.questions && Array.isArray(parsed.questions)) {
          // Normalize questions to maintain backward & forward compatibility
          questions = parsed.questions.map((q: QuizQuestion) => {
            const normalized = { ...q }

            if (normalized.type === 'multiple_choice' || !normalized.type) {
              normalized.type = 'multiple_choice'
              
              // Handle answerIndex <-> answer string sync
              if (normalized.options && Array.isArray(normalized.options)) {
                if (typeof normalized.answerIndex === 'number' && normalized.options[normalized.answerIndex]) {
                  normalized.answer = normalized.options[normalized.answerIndex]
                } else if (normalized.answer && typeof normalized.answer === 'string') {
                  const idx = normalized.options.indexOf(normalized.answer)
                  if (idx !== -1) normalized.answerIndex = idx
                }
              }
            } else if (normalized.type === 'essay') {
              // Handle scoringRubric <-> keyPoints sync for backward compatibility
              if (normalized.scoringRubric && Array.isArray(normalized.scoringRubric)) {
                normalized.keyPoints = normalized.scoringRubric.map(
                  (r) => `${r.criterion} (Bobot: ${r.weight}%)`
                )
              } else if (normalized.keyPoints && Array.isArray(normalized.keyPoints)) {
                const defaultWeight = Math.floor(100 / normalized.keyPoints.length)
                normalized.scoringRubric = normalized.keyPoints.map((point) => ({
                  criterion: point,
                  weight: defaultWeight,
                }))
              }
            }

            return normalized
          })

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
