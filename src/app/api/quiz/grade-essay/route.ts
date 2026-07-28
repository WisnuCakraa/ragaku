import { NextRequest, NextResponse } from 'next/server'
import { generateChatCompletion } from '@/lib/ai'
import { buildEssayGradingPrompt } from '@/lib/prompts/essay'
import type { CriteriaBreakdownItem } from '@/types'

/**
 * Skala partial credit politomus (Muraki, 1992 — Generalized Partial Credit Model).
 * Esai tidak dinilai benar/salah (dichotomous), melainkan 5 tingkat kebenaran.
 */
const VALID_PARTIAL_SCORES = [0, 25, 50, 75, 100]

/**
 * MENGGESER partialScore mentah dari LLM ke skala politomus yang valid
 * (0/25/50/75/100). Mencegah nilai liar seperti 42 atau 83.
 */
function snapToPolytomous(raw: unknown): number {
  const num = typeof raw === 'number' && !Number.isNaN(raw) ? raw : 0
  if (VALID_PARTIAL_SCORES.includes(num)) return num
  // Bulatkan ke kelipatan 25 terdekat, lalu clamp ke [0,100]
  const snapped = Math.round(num / 25) * 25
  return Math.max(0, Math.min(100, snapped))
}

/**
 * Weighted Sum Model ternormalisasi.
 *
 *   Score = Σ(wᵢ · pᵢ) / Σ(wᵢ)
 *
 * - wᵢ = bobot kriteria ke-i
 * - pᵢ = partial score ke-i (skala 0-100)
 * - Pembagi Σ(wᵢ) melakukan NORMALISASI: jika total bobot rubrik ≠ 100,
 *   rumus tetap fair (tidak over/under-scoring).
 *
 * Ini memperbaiki kelemahan sistem lama yang tidak enforce normalisasi bobot.
 */
function computeWeightedSumScore(
  breakdown: Array<{ weight: number; partialScore: number }>
): number {
  const totalWeight = breakdown.reduce((sum, b) => sum + (b.weight || 0), 0)
  if (totalWeight <= 0) return 0

  const weightedSum = breakdown.reduce(
    (sum, b) => sum + (b.weight || 0) * (b.partialScore || 0),
    0
  )

  // weightedSum sudah berbobot×persen; bagi totalWeight utk normalisasi ke 0-100
  return Math.round(weightedSum / totalWeight)
}

export async function POST(req: NextRequest) {
  try {
    const { question, studentAnswer, scoringRubric, keyPoints } = await req.json()

    if (!question || !studentAnswer) {
      return NextResponse.json(
        { error: 'Missing question or studentAnswer' },
        { status: 400 }
      )
    }

    const prompt = buildEssayGradingPrompt(
      question,
      studentAnswer,
      scoringRubric,
      keyPoints
    )

    let attempts = 0
    let gradingResult: { criteriaBreakdown?: unknown[]; skor?: unknown; feedback_siswa?: string } | null = null

    while (attempts < 2) {
      try {
        const content = await generateChatCompletion(
          [{ role: 'user', content: prompt }],
          { temperature: 0.1, jsonMode: true } // Low temp for more consistent grading
        )
        const parsed = JSON.parse(content || '{}')

        if (parsed.skor !== undefined && parsed.feedback_siswa) {
          gradingResult = parsed
          break
        }
      } catch (err) {
        console.error(`Essay grading attempt ${attempts + 1} failed:`, err)
      }
      attempts++
    }

    if (!gradingResult) {
      return NextResponse.json(
        { error: 'Failed to grade the essay. Please try again.' },
        { status: 500 }
      )
    }

    // Normalisasi criteriaBreakdown: pastikan partialScore politomus + field fulfilled konsisten
    const rawBreakdown = Array.isArray(gradingResult.criteriaBreakdown)
      ? gradingResult.criteriaBreakdown
      : []

    const criteriaBreakdown: CriteriaBreakdownItem[] = rawBreakdown.map(
      (item: unknown): CriteriaBreakdownItem => {
        const obj = (item ?? {}) as Record<string, unknown>
        const partialScore = snapToPolytomous(obj.partialScore)
        // fulfilled diturunkan dari partialScore (threshold 50) utk kompatibilitas UI
        const fulfilled =
          typeof obj.fulfilled === 'boolean' ? obj.fulfilled : partialScore >= 50
        return {
          criterion: typeof obj.criterion === 'string' ? obj.criterion : '',
          weight: typeof obj.weight === 'number' ? obj.weight : 0,
          partialScore,
          fulfilled,
          note: typeof obj.note === 'string' ? obj.note : undefined,
        }
      }
    )

    // Hitung skor akhir via Weighted Sum Model ternormalisasi.
    // Kode (bukan LLM) yang menjadi sumber kebenaran skor — mencegah halusinasi angka.
    let finalScore: number
    if (criteriaBreakdown.length > 0) {
      finalScore = computeWeightedSumScore(
        criteriaBreakdown.map((c) => ({
          weight: c.weight,
          partialScore: c.partialScore ?? 0,
        }))
      )
    } else {
      // Fallback: pakai skor mentah dari LLM jika tidak ada breakdown
      const raw =
        typeof gradingResult.skor === 'number' ? gradingResult.skor : 0
      finalScore = Math.max(0, Math.min(100, Math.round(raw)))
    }

    // Safety clamp
    finalScore = Math.max(0, Math.min(100, finalScore))

    return NextResponse.json({
      score: finalScore,
      feedback: gradingResult.feedback_siswa,
      criteriaBreakdown,
    })
  } catch (error) {
    console.error('Essay Grading API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}