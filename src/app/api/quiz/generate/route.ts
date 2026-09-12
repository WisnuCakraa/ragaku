import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { createAdminClient } from '@/lib/supabase/server'
import { buildQuizPrompt } from '@/lib/prompts/quiz'
import { deduplicateQuestions } from '@/lib/rag/quiz-utils'
import { QUESTIONS_PER_LEVEL } from '@/lib/xp'
import { QuizLevel, QuizQuestion } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { docId, level, subject } = await req.json()

    if (!docId || !level) {
      return NextResponse.json({ error: 'Missing docId or level' }, { status: 400 })
    }

    const targetCount = QUESTIONS_PER_LEVEL[level as QuizLevel] ?? 5

    // Use admin client to read document_chunks (bypasses RLS for server-side reads)
    const supabase = createAdminClient()

    // Get all chunks for the document
    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select('content')
      .eq('doc_id', docId)

    if (chunksError || !chunks || chunks.length === 0) {
      return NextResponse.json({ error: 'Failed to retrieve document content' }, { status: 500 })
    }

    // Pick random chunks for variety — skala jumlah chunk dengan target soal
    const minChunks = Math.min(chunks.length, Math.max(5, Math.ceil(targetCount * 0.8)))
    const maxChunks = Math.min(chunks.length, Math.max(8, Math.ceil(targetCount * 1.2)))
    const numChunks = Math.floor(Math.random() * (maxChunks - minChunks + 1)) + minChunks
    const shuffled = [...chunks].sort(() => 0.5 - Math.random())
    const context = shuffled.slice(0, numChunks).map((c) => c.content).join('\n\n')

    // Generate Quiz with Retry Logic + Dedup
    // Loop retry berhenti jika: (a) sudah dapat >= targetCount soal unik,
    // atau (b) sudah mencapai batas attempt.
    let attempts = 0
    const MAX_ATTEMPTS = 3
    let questions: QuizQuestion[] | null = null

    while (attempts < MAX_ATTEMPTS) {
      try {
        const prompt = buildQuizPrompt(
          context,
          level as QuizLevel,
          targetCount,
          subject,
          targetCount // advanced essay count = targetCount
        )

        const content = await generateChatCompletion(
          [{ role: 'user', content: prompt }],
          { temperature: 0.7, jsonMode: true }
        )
        const parsed = JSON.parse(content || '{}')

        if (parsed.questions && Array.isArray(parsed.questions)) {
          // Normalize questions to maintain backward & forward compatibility
          const normalized = parsed.questions.map((q: QuizQuestion) => {
            const nq = { ...q }

            if (nq.type === 'multiple_choice' || !nq.type) {
              nq.type = 'multiple_choice'

              // Handle answerIndex <-> answer string sync
              if (nq.options && Array.isArray(nq.options)) {
                if (typeof nq.answerIndex === 'number' && nq.options[nq.answerIndex]) {
                  nq.answer = nq.options[nq.answerIndex]
                } else if (nq.answer && typeof nq.answer === 'string') {
                  const idx = nq.options.indexOf(nq.answer)
                  if (idx !== -1) nq.answerIndex = idx
                }
              }
            } else if (nq.type === 'essay') {
              // Handle scoringRubric <-> keyPoints sync for backward compatibility
              if (nq.scoringRubric && Array.isArray(nq.scoringRubric)) {
                nq.keyPoints = nq.scoringRubric.map(
                  (r) => `${r.criterion} (Bobot: ${r.weight}%)`
                )
              } else if (nq.keyPoints && Array.isArray(nq.keyPoints)) {
                const defaultWeight = Math.floor(100 / nq.keyPoints.length)
                nq.scoringRubric = nq.keyPoints.map((point) => ({
                  criterion: point,
                  weight: defaultWeight,
                }))
              }
            }

            return nq
          })
          // Akumulasikan soal unik lintas attempt agar retry memperbaiki kekurangan.
          const incomingUnique: QuizQuestion[] = deduplicateQuestions<QuizQuestion>(normalized)
          questions = questions
            ? deduplicateQuestions<QuizQuestion>([...questions, ...incomingUnique])
            : incomingUnique

          // Berhenti jika sudah cukup soal unik
          if (questions.length >= targetCount) {
            questions = questions.slice(0, targetCount)
            break
          }
        }
      } catch (err) {
        console.error(`Attempt ${attempts + 1} failed:`, err)
      }
      attempts++
    }

    if (!questions || questions.length === 0) {
      return NextResponse.json({ error: 'Failed to generate a valid quiz' }, { status: 500 })
    }

    return NextResponse.json({ questions })

  } catch (error) {
    console.error('Quiz Generate API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}