import { generateEmbedding, generateQueryEmbedding } from './src/lib/rag/embeddings'

async function test() {
  console.log('Testing model-agnostic embedding provider...')
  console.log('Current Provider:', process.env.EMBEDDING_PROVIDER || 'google (default)')

  try {
    const text = 'Hello world'
    console.log(`Generating embedding for: "${text}"...`)
    const embedding = await generateEmbedding(text)
    console.log('Embedding length:', embedding.length)
    
    if (embedding.length === 1024) {
      console.log('SUCCESS: Generated 1024-dimension embedding (expected for BGE-M3).')
    } else if (embedding.length === 768) {
      console.log('SUCCESS: Generated 768-dimension embedding (expected for Google AI).')
    } else if (embedding.length === 384) {
      console.log('SUCCESS: Generated 384-dimension embedding (expected for old MiniLM).')
    } else {
      console.warn('WARNING: Unexpected embedding dimension:', embedding.length)
    }

    console.log('Generating query embedding...')
    const queryEmbedding = await generateQueryEmbedding('What is RAG?')
    console.log('Query embedding length:', queryEmbedding.length)

  } catch (error) {
    console.error('FAILED to generate embedding:', error)
    console.log('\nNote: This might be due to a missing API key in the environment.')
  }
}

test()
