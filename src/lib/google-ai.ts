import { GoogleGenAI } from '@google/genai'

const client = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY!,
})

const MODEL_PRIORITY = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
];

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

/**
 * Generates a chat completion using the new @google/genai SDK
 * with automatic model cascading for High Availability.
 */
export async function generateChatCompletion(
  messages: ChatMessage[],
  options: { temperature?: number; jsonMode?: boolean } = {}
) {
  const systemMessage = messages.find(m => m.role === 'system');
  const chatMessages = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

  for (const modelName of MODEL_PRIORITY) {
    try {
      // This log helps you see which model is currently working in the Next.js server terminal
      console.log(`🚀 Trying model: ${modelName}...`);

      const result = await client.models.generateContent({
        model: modelName,
        contents: chatMessages,
        config: {
          systemInstruction: systemMessage?.content,
          temperature: options.temperature ?? 0.3,
          responseMimeType: options.jsonMode ? 'application/json' : 'text/plain',
        },
      });

      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) throw new Error("Empty response from Gemini");

      console.log(`✅ Successfully used: ${modelName}`);
      return text;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn(`⚠️ Failed on ${modelName}: ${errorMessage.substring(0, 100)}...`);
    }
  }

  // If the execution reaches this point, it means all Google models have failed or exhausted their quota
  console.error('❌ All Gemini models have run out of quota or encountered an error.');
  throw new Error("All Google AI models failed or hit quota.");
}