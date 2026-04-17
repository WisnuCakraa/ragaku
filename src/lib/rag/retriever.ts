import { createClient } from '../supabase/server'
import { generateQueryEmbedding } from './embeddings'
import { DocumentChunk } from '@/types'

/**
 * Retrieves relevant chunks from Supabase using vector similarity search.
 */
export async function retrieveRelevantChunks(
  query: string,
  docId: string,
  topK = 5
): Promise<DocumentChunk[]> {
  const supabase = await createClient()
  const queryEmbedding = await generateQueryEmbedding(query)

  const { data, error } = await supabase.rpc('match_documents', {
    query_embedding: queryEmbedding,
    match_doc_id: docId,
    match_count: topK,
  })

  if (error) {
    console.error('Error retrieving chunks:', error)
    return []
  }

  return data as DocumentChunk[]
}
