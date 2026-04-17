import { GoogleGenAI } from '@google/genai'

const client = new GoogleGenAI({ 
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY!,
})

// Urutan: kualitas tertinggi yang tersedia & quota cukup duluan
const MODEL_PRIORITY = [
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-1.5-flash-latest',
  'gemini-3-flash-preview',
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

  // Loop untuk mencoba model satu per satu sesuai prioritas
  for (const modelName of MODEL_PRIORITY) {
    try {
      // Log ini akan membantumu melihat model mana yang sedang bekerja di terminal server Next.js
      console.log(`🚀 Mencoba model: ${modelName}...`);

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
      
      console.log(`✅ Berhasil menggunakan: ${modelName}`);
      return text; // Jika berhasil, langsung kembalikan teks dan keluar dari loop

    } catch (error: any) {
      const errorMessage = error.message || String(error);
      console.warn(`⚠️ Gagal pada ${modelName}: ${errorMessage.substring(0, 100)}...`);
      
      // Jika error, loop akan 'continue' (otomatis lanjut) mencoba model berikutnya di array
    }
  }

  // Jika kode sampai di titik ini, berarti keempat model Google di atas gagal/habis kuota semua
  console.error('❌ Semua model Gemini kehabisan kuota atau mengalami error.');
  throw new Error("All Google AI models failed or hit quota."); 
}