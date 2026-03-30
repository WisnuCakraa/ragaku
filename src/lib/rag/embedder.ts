import { generateEmbedding } from '../huggingface'

/**
 * Generates embeddings for an array of text chunks.
 * Uses sequential processing to avoid hitting HuggingFace Inference API rate limits.
 */
export async function embedChunks(chunks: string[]): Promise<number[][]> {
  const embeddings: number[][] = []
  
  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk)
    embeddings.push(embedding)
    
    // Small delay to be safe
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  return embeddings
}
