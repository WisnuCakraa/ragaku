import { QuizLevel } from '@/types'

/**
 * Builds the prompt for generating quiz questions based on document context.
 */
export function buildQuizPrompt(context: string, level: QuizLevel, count = 5): string {
  const levelInstructions: Record<QuizLevel, string> = {
    beginner: 'Uji pemahaman literal: Fokus pada definisi, istilah dasar, dan fakta eksplisit (5W1H) yang tertulis langsung di dalam teks.',
    intermediate: 'Uji pemahaman analitis: Fokus pada hubungan sebab-akibat, perbandingan antar konsep, dan penyimpulan (inferensi) dari informasi yang ada di teks.',
    advanced: 'Uji pemahaman sintesis & evaluasi: Berikan skenario terapan, studi kasus mini, atau minta penyelesaian masalah menggunakan prinsip/konsep dari teks.'
  }

  const instruction = levelInstructions[level]

  return `Anda adalah seorang pembuat soal ujian dan pendidik ahli. 
Tugas Anda adalah membuat ${count} pertanyaan pilihan ganda tingkat ${level.toUpperCase()} berdasarkan konteks dokumen di bawah ini.

KONTEKS DOKUMEN:
"""
${context}
"""

FOKUS SOAL (${level.toUpperCase()}):
${instruction}

ATURAN PEMBUATAN SOAL:
1. Pilihan Ganda: Sediakan 4 pilihan jawaban untuk setiap soal.
2. Pengecoh (Distractor): Pilihan jawaban yang salah HARUS masuk akal dan relevan dengan topik, tetapi secara faktual salah berdasarkan teks. Jangan buat pengecoh yang terlalu mudah ditebak.
3. Pengacakan: Pastikan posisi jawaban yang benar bervariasi (tidak selalu di posisi pertama atau terakhir).
4. Penjelasan: Penjelasan harus detail—beritahu mengapa jawaban tersebut benar dan mengapa pengecoh lainnya salah dengan merujuk pada teks.
5. Bahasa: Gunakan Bahasa Indonesia yang baku, profesional, dan tidak ambigu.

SYARAT OUTPUT (SANGAT PENTING):
Hasilkan output HANYA dalam format JSON murni. JANGAN bungkus dengan markdown code block (seperti \`\`\`json). JANGAN tambahkan kata pengantar atau penutup apa pun.

Format JSON harus persis seperti ini:
{ 
  "questions": [
    { 
      "question": "Teks pertanyaan di sini...", 
      "options": ["Opsi 1", "Opsi 2", "Opsi 3", "Opsi 4"], 
      "answer": "Salinan teks dari salah satu opsi yang benar (harus sama persis)", 
      "explanation": "Penjelasan komprehensif..." 
    }
  ] 
}`
}