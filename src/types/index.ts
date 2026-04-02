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

export interface QuizQuestion {
  question: string
  options: string[]
  answer: string
  explanation: string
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
  xp: number
  streak: number
  last_activity: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  source_pages?: number[]
}
