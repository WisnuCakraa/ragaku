import { HfInference } from '@huggingface/inference'

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY)

export const HF_MODEL = 'BAAI/bge-m3'

export async function generateEmbedding(text: string): Promise<number[]> {
  const result = await hf.featureExtraction({
    model: HF_MODEL,
    inputs: text,
  })

  return result as number[]
}
