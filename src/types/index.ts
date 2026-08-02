export type QuizLevel = 'beginner' | 'intermediate' | 'advanced'

export interface Document {
  id: string
  user_id: string
  title: string
  file_url: string
  page_count: number
  created_at: string
}

export interface DocumentChunk {
  id: string
  doc_id: string
  content: string
  embedding?: number[]
  page_number: number
}

export interface ScoringRubricItem {
  criterion: string
  weight: number
  /**
   * Acceptable variations: daftar sinonim / cara lain menyatakan kriteria
   * yang harus dianggap benar (dukung makna paralel, bukan keyword match).
   * Generated oleh prompt pembuat soal untuk membantu grader.
   */
  acceptableVariations?: string[]
}

/**
 * Hasil penilaian per kriteria.
 *
 * AKADEMIK: Menggunakan skala POLYTOMUS (0-100) yang diilhami oleh
 * Generalized Partial Credit Model (Muraki, 1992). Skor per kriteria
 * tidak lagi dichotomous (benar/salah), melainkan memberi kredit parsial
 * (partial credit) sesuai tingkat kebenaran jawaban siswa.
 *
 * Catatan kompatibilitas: field `fulfilled` diturunkan dari `partialScore`
 * (>= 50 dianggap terpenuhi) agar UI lama tetap berfungsi.
 */
export interface CriteriaBreakdownItem {
  criterion: string
  weight: number
  /** Skor parsial kriteria (0-100). Skala politomus. */
  partialScore?: number
  /** Diturunkan dari partialScore (>= 50 = true). Kompatibilitas UI lama. */
  fulfilled?: boolean
  note?: string
}

export interface EssayGradingResult {
  score: number
  feedback: string
  criteriaBreakdown?: CriteriaBreakdownItem[]
}

export interface QuizQuestion {
  type?: 'multiple_choice' | 'essay'
  bloomLevel?: string
  question: string

  // For multiple_choice
  options?: string[]
  answerIndex?: number
  answer?: string
  explanation?: string

  // For essay
  scoringRubric?: ScoringRubricItem[]
  keyPoints?: string[]
  studentAnswer?: string
  essayScore?: number
  essayFeedback?: string
  criteriaBreakdown?: CriteriaBreakdownItem[]
}

export interface QuizHistory {
  id: string
  doc_id: string
  user_id: string
  level: QuizLevel
  score: number
  questions: QuizQuestion[]
  created_at: string
}

export interface UserProgress {
  id: string
  user_id: string
  doc_id: string
  current_level: QuizLevel
  total_quiz: number
  avg_score: number
  /** Total XP dari Kuis — menentukan level kuis (threshold di src/lib/xp.ts). */
  xp: number
  /** Total XP dari Flashcard — terpisah, TIDAK menaikkan level kuis. */
  flashcard_xp?: number
  streak: number
  last_activity: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  source_pages?: number[]
}

/**
 * Flashcard untuk mode hafalan (PRD V2 §3.2).
 *
 * Berbeda dengan QuizQuestion: flashcard tidak dinilai ketat,
 * hanya mode santai latihan hafalan dengan Active Recall.
 */
export interface Flashcard {
  id: string
  front: string
  back: string
  /** Nomor halaman sumber konteks (opsional, untuk referensi) */
  source_page?: number
}
