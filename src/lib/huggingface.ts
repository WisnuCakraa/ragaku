import { HfInference } from '@huggingface/inference'

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY)

export const HF_MODEL = 'sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2'

export async function generateEmbedding(text: string): Promise<number[]> {
  const result = await hf.featureExtraction({
    model: HF_MODEL,
    inputs: text,
  })

  return result as number[]
}
