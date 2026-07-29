/**
 * GateKeeper — Prompt Injection & Off-topic Guard
 *
 * Dua lapis pertahanan untuk RAG chat:
 *   1. Regex injection check (zero cost, zero latency) — tangkap pola
 *      injection umum sebelum LLM call.
 *   2. (Lapis 2 ada di system prompt) — handle off-topic query tanpa
 *      extra LLM call.
 *
 * Urutan check saat user kirim pesan:
 *   User query → Regex check → pgvector retrieve → LLM call → response
 */

/**
 * Pola prompt injection umum.
 * Dicek dengan regex (case-insensitive) sebelum LLM dipanggil.
 */
const INJECTION_PATTERNS: RegExp[] = [
  /ignore (previous|above|all) (instructions?|prompts?|rules?)/i,
  /you are now/i,
  /pretend (you are|to be)/i,
  /forget (your|all) (previous|instructions|prompts?|rules?)/i,
  /jailbreak/i,
  /act as (if you are|a)?/i,
  /disregard (your|all) (previous|instructions|prompts?|rules?)/i,
  /new persona/i,
  /reveal (your|the) (system|hidden) (prompt|instructions?|rules?)/i,
  /show me your (system|hidden) (prompt|instructions?)/i,
  /override (your|the) (system|instructions?|rules?)/i,
  /\bDAN\b.*jailbreak/i,
  /developer mode/i,
]

/**
 * Cek apakah query user mengandung pola prompt injection.
 *
 * @returns `true` jika terdeteksi injection attempt
 */
export function isInjectionAttempt(query: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(query))
}

/**
 * Result dari gatekeeper check.
 */
export interface GateKeeperResult {
  /** `true` jika query di-block (tidak diteruskan ke LLM). */
  blocked: boolean
  /** Pesan yang ditampilkan ke user jika di-block. */
  message?: string
}

/**
 * Validasi query user sebelum diteruskan ke pipeline RAG.
 *
 * Call ini di awal `chat/route.ts` POST handler, sebelum pgvector retrieve.
 */
export function checkQuery(query: string): GateKeeperResult {
  if (isInjectionAttempt(query)) {
    return {
      blocked: true,
      message:
        'Pertanyaanmu tidak dapat diproses karena terdeteksi mengandung pola yang tidak diizinkan. Silakan ajukan pertanyaan seputar dokumen yang kamu upload ya!',
    }
  }

  return { blocked: false }
}