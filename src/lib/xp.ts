import { QuizLevel } from '@/types'

/**
 * XP thresholds for level progression.
 *
 * Single source of truth — used by:
 * - `quiz/save/route.ts` (level-up logic)
 * - `quiz/[docId]/page.tsx` (LeagueCard XP display)
 * - `QuizResult.tsx` (rank progression bar)
 * - `ProgressDashboard.tsx` (tier progress)
 * - `progress/page.tsx` (level computation)
 * - `dashboard/page.tsx` (user level pill)
 *
 * A user levels up when their total XP reaches the next tier's `min`.
 * This mirrors the authoritative logic in `POST /api/quiz/save`.
 */
export const XP_THRESHOLDS = {
  beginner: { min: 0, max: 500 },
  intermediate: { min: 500, max: 1200 },
  advanced: { min: 1200, max: 2000 },
} as const

/**
 * Jumlah soal per level kuis (Bug 3: Silver = 10 soal).
 * Bronze (beginner) = 5 soal pilihan ganda (C1-C2)
 * Silver (intermediate) = 10 soal pilihan ganda (C3-C4)
 * Gold (advanced) = 2 soal essay (C5)
 */
export const QUESTIONS_PER_LEVEL = {
  beginner: 5,
  intermediate: 10,
  advanced: 2,
} as const

export function getLevelFromXp(totalXp: number): QuizLevel {
  if (totalXp >= XP_THRESHOLDS.advanced.min) return 'advanced'
  if (totalXp >= XP_THRESHOLDS.intermediate.min) return 'intermediate'
  return 'beginner'
}

export function getTierXpRange(level: QuizLevel): number {
  return XP_THRESHOLDS[level].max - XP_THRESHOLDS[level].min
}

export function getXpProgressInTier(totalXp: number, level: QuizLevel): number {
  const { min, max } = XP_THRESHOLDS[level]
  if (totalXp <= min) return 0
  if (totalXp >= max) return max - min
  return totalXp - min
}

export function getTierLabel(level: QuizLevel): string {
  switch (level) {
    case 'beginner':
      return 'Bronze'
    case 'intermediate':
      return 'Silver'
    case 'advanced':
      return 'Gold'
  }
}

export function getTierTitle(level: QuizLevel): string {
  switch (level) {
    case 'beginner':
      return 'Bronze Explorer'
    case 'intermediate':
      return 'Silver Scholar'
    case 'advanced':
      return 'Gold Master'
  }
}