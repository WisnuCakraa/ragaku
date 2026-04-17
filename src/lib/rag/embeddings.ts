import * as huggingface from '../huggingface'

/**
 * Generates an embedding for the given text using HuggingFace's BGE-M3 model.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  return huggingface.generateEmbedding(text)
}

/**
 * Generates an embedding for a search query.
 */
export async function generateQueryEmbedding(query: string): Promise<number[]> {
  return huggingface.generateEmbedding(query)
}
