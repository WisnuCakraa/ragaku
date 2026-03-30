import { QuizLevel } from '@/types'

/**
 * Builds the prompt for generating quiz questions based on document context.
 */
export function buildQuizPrompt(context: string, level: QuizLevel, count = 5): string {
  let instruction = ''

  switch (level) {
    case 'beginner':
      instruction = 'Fokus pada definisi, konsep dasar, dan fakta kunci dari teks.'
      break
    case 'intermediate':
      instruction = 'Fokus pada hubungan antar konsep, analisis sebab-akibat, dan implikasi dari informasi.'
      break
    case 'advanced':
      instruction = 'Fokus pada studi kasus, aplikasi konsep dalam situasi kompleks, dan evaluasi kritis terhadap materi.'
      break
  }

  return `Berdasarkan konteks dokumen berikut, buatlah ${count} pertanyaan pilihan ganda tingkat ${level}.
${instruction}

KONTEKS:
${context}

SYARAT OUTPUT:
1. Format harus JSON murni seperti ini: 
{ 
  "questions": [
    { 
      "question": "...", 
      "options": ["Teks Pilihan 1", "Teks Pilihan 2", ...], 
      "answer": "Salinan teks dari salah satu anggota 'options' yang benar (BUKAN huruf A/B/C)", 
      "explanation": "..." 
    }
  ] 
}
2. Pastikan pilihan jawaban (options) bervariasi dan tidak mudah ditebak.
3. Explanation harus menjelaskan mengapa jawaban tersebut benar dan merujuk pada konsep di teks.
4. Gunakan Bahasa Indonesia.

PENTING: Berikan variasi pertanyaan yang berbeda setiap kali dipanggil, jangan terpaku pada satu pola jawaban.`
}
