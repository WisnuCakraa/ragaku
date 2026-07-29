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
  /** `max` is a display target only — advanced is the highest level. */
  advanced: { min: 1200, max: 2000 },
} as const

/**
 * Determine the user's level from their total XP.
 */
export function getLevelFromXp(totalXp: number): QuizLevel {
  if (totalXp >= XP_THRESHOLDS.advanced.min) return 'advanced'
  if (totalXp >= XP_THRESHOLDS.intermediate.min) return 'intermediate'
  return 'beginner'
}

/**
 * The XP width of a single tier (how much XP it spans).
 */
export function getTierXpRange(level: QuizLevel): number {
  return XP_THRESHOLDS[level].max - XP_THRESHOLDS[level].min
}

/**
 * Progress within a specific tier for a given total XP.
 *
 * - Returns `0` if the user hasn't entered this tier yet.
 * - Caps at the tier's full range once completed.
 *
 * Useful for LeagueCards that show per-tier progress bars.
 */
export function getXpProgressInTier(totalXp: number, level: QuizLevel): number {
  const { min, max } = XP_THRESHOLDS[level]
  if (totalXp <= min) return 0
  if (totalXp >= max) return max - min
  return totalXp - min
}

/**
 * Human-readable tier name (English label used across the UI).
 */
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

/**
 * Human-readable title shown in the user level pill / dashboard.
 */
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