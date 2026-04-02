import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { QuizLevel, UserProgress } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { docId, level, score, xpEarned, questions } = await req.json()

    if (!docId || level === undefined || score === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Use admin client for all DB writes (bypasses RLS)
    const supabase = createAdminClient()

    // 1. Save to quiz_history
    const { error: historyError } = await supabase
      .from('quiz_history')
      .insert({
        doc_id: docId,
        user_id: user.id,
        level,
        score,
        xp_earned: xpEarned || 0,
        questions,
      })

    if (historyError) {
      console.error('Quiz history error:', historyError)
      return NextResponse.json({ error: 'Failed to save quiz history' }, { status: 500 })
    }

    // 2. Update User Progress
    const { data: progress, error: progressFetchError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('doc_id', docId)
      .maybeSingle()

    if (progressFetchError) {
      console.error('Progress fetch error:', progressFetchError)
      return NextResponse.json({ error: 'Failed to fetch progress' }, { status: 500 })
    }

    const today = new Date().toISOString().split('T')[0]
    const currentMaxLevel: QuizLevel = (progress?.current_level as QuizLevel) || 'beginner'
    const currentXP = progress?.xp || 0
    const newXP = currentXP + (xpEarned || 0)
    
    let levelUp = false
    let nextLevel: QuizLevel = currentMaxLevel

    // Level thresholds based on XP
    if (newXP >= 1200) {
      if (currentMaxLevel !== 'advanced') {
        nextLevel = 'advanced'
        levelUp = true
      }
    } else if (newXP >= 500) {
      if (currentMaxLevel === 'beginner') {
        nextLevel = 'intermediate'
        levelUp = true
      }
    }

    let finalProgress: UserProgress

    if (!progress) {
      // First time progress
      const { data: newProgress, error: insertError } = await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          doc_id: docId,
          current_level: nextLevel,
          total_quiz: 1,
          avg_score: score as number,
          xp: newXP,
          streak: 1,
          last_activity: today,
        })
        .select()
        .single()
      
      if (insertError) throw insertError
      finalProgress = newProgress as unknown as UserProgress
    } else {
      // Update existing progress
      const oldTotal = progress.total_quiz
      const oldAvg = progress.avg_score
      const newTotal = oldTotal + 1
      const newAvg = (oldAvg * oldTotal + score) / newTotal

      // Streak logic
      const lastActivity = progress.last_activity
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toISOString().split('T')[0]

      let newStreak = progress.streak
      if (lastActivity === yesterdayStr) {
        newStreak += 1
      } else if (lastActivity !== today) {
        newStreak = 1
      }

      const { data: updatedProgress, error: updateError } = await supabase
        .from('user_progress')
        .update({
          current_level: nextLevel,
          total_quiz: newTotal,
          avg_score: newAvg,
          xp: newXP,
          streak: newStreak,
          last_activity: today,
        })
        .eq('id', progress.id)
        .select()
        .single()

      if (updateError) throw updateError
      finalProgress = updatedProgress as unknown as UserProgress
    }

    return NextResponse.json({ 
      success: true, 
      progress: finalProgress, 
      levelUp 
    })

  } catch (error) {
    console.error('Quiz Save API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
