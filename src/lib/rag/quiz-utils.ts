/**
 * Normalizes a quiz option or answer by removing common prefixes 
 * like "A. ", "A) ", "1. ", etc. and trimming whitespace.
 */
export function normalizeQuizText(text: string): string {
  if (!text) return ''

  // Remove common prefixes: "A. ", "A) ", "1. ", "1) ", "A: "
  // Regular expression matches a letter or number followed by a period, parenthesis, or colon, plus optional space
  const normalized = text.trim().replace(/^[a-zA-Z0-9][.)\s:]+\s*/, '')
  return normalized.trim().toLowerCase()
}

/**
 * Checks if a selected option matches the correct answer using 
 * multiple fallback strategies to handle AI output variations.
 */
export function smartMatch(option: string, answer: string, allOptions?: string[]): boolean {
  if (!option || !answer) return false
  const normOption = normalizeQuizText(option)
  const normAnswer = normalizeQuizText(answer)

  // Direct match after normalization
  if (normOption === normAnswer) return true

  // Map single-letter answer (A, B, C, D) to option index
  // This handles JSONs where "answer" is just "A" instead of the full text
  if (allOptions && /^[a-dA-D]$/.test(answer.trim())) {
    const index = answer.trim().toUpperCase().charCodeAt(0) - 65
    if (allOptions[index] === option) return true
  }

  // Check if the answer is just the "A", "B", "C", "D" prefix
  // If answer is "A" and option is "A. Concept", then it's a match
  const optionPrefixMatch = option.trim().match(/^([a-zA-Z0-9])[.)\s:]/)
  if (optionPrefixMatch && optionPrefixMatch[1].toLowerCase() === answer.trim().toLowerCase()) {
    return true
  }

  // Fuzzy match: Check if one is a substring of the other (after normalization)
  if (normOption.length > 5 && normAnswer.length > 5) {
    if (normOption.includes(normAnswer) || normAnswer.includes(normOption)) {
      return true
    }
  }

  return false
}

/**
 * Normalisasi teks soal untuk perbandingan duplikat:
 * lowercase, trim, hapus tanda baca, collapse whitespace berlebih.
 */
function normalizeForDedup(text: string): string {
  if (!text) return ''
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Hitung similarity antar dua string menggunakan Dice coefficient
 * berbasis bigram token. Return 0-1.
 */
function bigramSimilarity(a: string, b: string): number {
  const tokensA = a.split(' ').filter(Boolean)
  const tokensB = b.split(' ').filter(Boolean)
  if (tokensA.length < 2 || tokensB.length < 2) {
    // Fallback ke overlap token sederhana untuk string pendek
    const setA = new Set(tokensA)
    const setB = new Set(tokensB)
    const intersection = [...setA].filter((t) => setB.has(t)).length
    const union = new Set([...tokensA, ...tokensB]).size
    return union === 0 ? 0 : intersection / union
  }

  const bigramsA = new Set<string>()
  for (let i = 0; i < tokensA.length - 1; i++) {
    bigramsA.add(`${tokensA[i]} ${tokensA[i + 1]}`)
  }
  const bigramsB = new Set<string>()
  for (let i = 0; i < tokensB.length - 1; i++) {
    bigramsB.add(`${tokensB[i]} ${tokensB[i + 1]}`)
  }

  let intersection = 0
  for (const bg of bigramsA) {
    if (bigramsB.has(bg)) intersection++
  }
  const total = bigramsA.size + bigramsB.size
  return total === 0 ? 0 : (2 * intersection) / total
}

export const DEDUP_SIMILARITY_THRESHOLD = 0.9

/**
 * Filter soal yang duplikat dari array QuizQuestion.
 * Kriteria duplikat:
 *  1. Teks soal sama persis setelah normalisasi.
 *  2. Teks soal memiliki similarity >= threshold (default 0.9).
 * Mengembalikan array unik (mempertahankan urutan kemunculan pertama).
 */
export function deduplicateQuestions<T extends { question?: string }>(
  questions: T[],
  similarityThreshold: number = DEDUP_SIMILARITY_THRESHOLD
): T[] {
  const seen: string[] = []
  const result: T[] = []

  for (const q of questions) {
    const normalized = normalizeForDedup(q.question ?? '')
    if (!normalized) continue

    const isDuplicate = seen.some(
      (s) => bigramSimilarity(s, normalized) >= similarityThreshold
    )

    if (!isDuplicate) {
      seen.push(normalized)
      result.push(q)
    }
  }

  return result
}