import { generateEmbedding } from './embeddings'

/**
 * Maximum number of concurrent embedding API calls.
 *
 * HuggingFace free tier can handle a few parallel requests without
 * hitting rate limits. If you get HTTP 429 errors, lower this value.
 */
const CONCURRENCY = 5

/**
 * Number of retry attempts for a single chunk that fails
 * (network error, rate limit, timeout, etc.).
 */
const MAX_RETRIES = 2

/**
 * Base delay (ms) for exponential backoff between retries.
 */
const RETRY_BASE_DELAY = 500

/**
 * Embeds a single chunk with retry logic and exponential backoff.
 *
 * @param text - The text chunk to embed
 * @param retries - Remaining retry attempts (internal use)
 * @returns Embedding vector (1024 dim)
 */
async function embedWithRetry(text: string, retries = MAX_RETRIES): Promise<number[]> {
  try {
    return await generateEmbedding(text)
  } catch (error) {
    if (retries <= 0) {
      throw error
    }

    const delay = RETRY_BASE_DELAY * Math.pow(2, MAX_RETRIES - retries)
    console.warn(
      `[Embedder] Chunk failed, retrying in ${delay}ms... (${retries} attempts left)`,
      error instanceof Error ? error.message : String(error)
    )
    await new Promise((resolve) => setTimeout(resolve, delay))
    return embedWithRetry(text, retries - 1)
  }
}

/**
 * Generates embeddings for an array of text chunks using **concurrent
 * batch processing**.
 *
 * Instead of sending one request at a time (sequential), this processes
 * `CONCURRENCY` chunks in parallel via Promise.all. This dramatically
 * reduces total embedding time:
 *
 *   Sequential: 825 chunks × 400ms = 330s (5.5 min)
 *   Concurrent: 825 chunks ÷ 5 × 400ms = 66s (~1 min)
 *
 * Each chunk has built-in retry with exponential backoff for resilience
 * against transient HuggingFace API errors (429 rate limit, network blips).
 *
 * @param chunks - Array of text chunks to embed
 * @returns Array of embedding vectors (same order as input chunks)
 */
export async function embedChunks(chunks: string[]): Promise<number[][]> {
  console.log(`[Embedder] Processing ${chunks.length} chunks with concurrency ${CONCURRENCY}...`)

  const embeddings: number[][] = new Array(chunks.length)
  let completed = 0

  // Process chunks in batches of CONCURRENCY
  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    const batch = chunks.slice(i, i + CONCURRENCY)
    const batchIndices = Array.from({ length: batch.length }, (_, j) => i + j)

    // Run this batch in parallel
    const results = await Promise.all(
      batch.map(async (text, j) => {
        const embedding = await embedWithRetry(text)
        return { index: batchIndices[j], embedding }
      })
    )

    // Store results at their original positions
    for (const { index, embedding } of results) {
      embeddings[index] = embedding
      completed++
    }

    // Progress log
    const percent = Math.round((completed / chunks.length) * 100)
    console.log(`[Embedder] Progress: ${completed}/${chunks.length} (${percent}%)`)
  }

  console.log(`[Embedder] Done! All ${chunks.length} chunks embedded.`)
  return embeddings
}