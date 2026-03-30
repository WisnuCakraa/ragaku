export function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
  const chunks: string[] = []
  let start = 0

  while (start < text.length) {
    const end = start + chunkSize
    const chunk = text.slice(start, end)
    chunks.push(chunk)
    
    if (end >= text.length) break
    
    // Move start by chunkSize - overlap
    start += (chunkSize - overlap)
  }

  return chunks
}
