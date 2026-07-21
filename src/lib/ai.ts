import * as groq from './groq'
import * as googleAI from './google-ai'

type AIProvider = 'groq' | 'google'

const PROVIDER: AIProvider = (process.env.AI_PROVIDER as AIProvider) || 'google'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export async function generateChatCompletion(
  messages: ChatMessage[],
  options: { temperature?: number; jsonMode?: boolean } = {}
) {
  try {
    if (PROVIDER === 'google') {
      return await googleAI.generateChatCompletion(messages, options)
    }
    return await callGroq(messages, options)
  } catch (error) {
    console.error(`AI Provider (${PROVIDER}) error:`, error)

    if (PROVIDER === 'google') {
      console.warn('Google AI failed or hit quota. Falling back to Groq...')
      try {
        return await callGroq(messages, options)
      } catch (fallbackError) {
        console.error('Fallback to Groq also failed:', fallbackError)
        throw fallbackError
      }
    }

    throw error
  }
}

async function callGroq(
  messages: ChatMessage[],
  options: { temperature?: number; jsonMode?: boolean } = {}
) {
  const completion = await groq.groq.chat.completions.create({
    messages,
    model: groq.MODEL,
    temperature: options.temperature ?? 0.3,
    response_format: options.jsonMode ? { type: 'json_object' } : undefined,
  })

  return completion.choices[0].message.content
}
