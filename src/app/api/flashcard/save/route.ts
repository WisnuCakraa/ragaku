import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

/**
 * Simpan XP dari Flashcard ke kolom `flashcard_xp` (TERPISAH dari `xp` kuis).
 * XP ini TIDAK menaikkan level kuis — hanya untuk badge/apresiasi hafalan.
 */
export async function POST(req: NextRequest) {
  try {
    const { docId, xpEarned } = await req.json()

    if (!docId || xpEarned === undefined) {
      return NextResponse.json({ error: 'Missing docId or xpEarned' }, { status: 400 })
    }

    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const admin = createAdminClient()

    // Cek apakah record progress sudah ada
    const { data: progress } = await admin
      .from('user_progress')
      .select('id, flashcard_xp')
      .eq('user_id', user.id)
      .eq('doc_id', docId)
      .maybeSingle()

    if (!progress) {
      // Buat record baru jika belum ada (streak & quiz ikut update juga)
      const today = new Date().toISOString().split('T')[0]
      const { error: insertError } = await admin
        .from('user_progress')
        .insert({
          user_id: user.id,
          doc_id: docId,
          current_level: 'beginner',
          total_quiz: 0,
          avg_score: 0,
          xp: 0,
          flashcard_xp: xpEarned,
          streak: 1,
          last_activity: today,
        })

      if (insertError) throw insertError
    } else {
      // Update flashcard_xp (TIDAK menyentuh kolom xp/level kuis)
      const newFlashcardXp = (progress.flashcard_xp || 0) + xpEarned
      const { error: updateError } = await admin
        .from('user_progress')
        .update({ flashcard_xp: newFlashcardXp })
        .eq('id', progress.id)

      if (updateError) throw updateError
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Flashcard Save API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}