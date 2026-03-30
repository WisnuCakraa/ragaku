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
  
  // 1. Direct match after normalization
  if (normOption === normAnswer) return true
  
  // 2. Map single-letter answer (A, B, C, D) to option index
  // This handles JSONs where "answer" is just "A" instead of the full text
  if (allOptions && /^[a-dA-D]$/.test(answer.trim())) {
    const index = answer.trim().toUpperCase().charCodeAt(0) - 65
    if (allOptions[index] === option) return true
  }

  // 3. Check if the answer is just the "A", "B", "C", "D" prefix
  // If answer is "A" and option is "A. Concept", then it's a match
  const optionPrefixMatch = option.trim().match(/^([a-zA-Z0-9])[.)\s:]/)
  if (optionPrefixMatch && optionPrefixMatch[1].toLowerCase() === answer.trim().toLowerCase()) {
    return true
  }
  
  // 4. Fuzzy match: Check if one is a substring of the other (after normalization)
  if (normOption.length > 5 && normAnswer.length > 5) {
    if (normOption.includes(normAnswer) || normAnswer.includes(normOption)) {
      return true
    }
  }
  
  return false
}
