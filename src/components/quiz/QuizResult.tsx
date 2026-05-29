import React from 'react'
import Link from 'next/link'
import { QuizLevel } from '@/types'
import Button from '../ui/Button'
import LevelBadge from './LevelBadge'

interface QuizResultProps {
  score: number
  level: QuizLevel
  levelUp: boolean
  xpEarned: number
  timeBonus: number
  onRetry: () => void
  onNextLevel?: () => void
  docId: string
}

const QuizResult: React.FC<QuizResultProps> = ({
  score,
  level,
  levelUp,
  xpEarned,
  timeBonus,
  onRetry,
  onNextLevel,
  docId,
}) => {
  const isPassed = score >= 80
  
  const getNextLevel = (current: QuizLevel): QuizLevel => {
    if (current === 'beginner') return 'intermediate'
    if (current === 'intermediate') return 'advanced'
    return 'advanced'
  }

  const nextLevel = getNextLevel(level)
  const totalXP = xpEarned + timeBonus

  const thresholds = {
    beginner: 500,
    intermediate: 1200,
    advanced: 2000
  }

  const currentThreshold = thresholds[level]

  return (
    <div className="w-full max-w-md mx-auto text-center animate-in zoom-in fade-in duration-500">
      <div className="mb-8">
        <div className="relative inline-block">
          <div className={`w-32 h-32 rounded-full border-8 flex items-center justify-center text-3xl font-bold mb-4 ${
            isPassed ? 'border-green-500 text-green-600' : 'border-orange-500 text-orange-600'
          }`}>
            {score}%
          </div>
          {isPassed && (
            <div className="absolute -top-2 -right-2 text-4xl animate-bounce">
              🎉
            </div>
          )}
        </div>
        
        <h2 className="text-2xl font-bold text-text-primary mb-2">
          {isPassed ? 'Luar Biasa!' : 'Terus Semangat!'}
        </h2>
        
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center justify-center gap-2 text-text-secondary text-sm">
            <span>Level:</span>
            <LevelBadge level={level} />
          </div>
          <div className="mt-4 flex flex-col items-center">
            <span className="text-4xl font-black text-green-primary">+{totalXP} XP</span>
            {timeBonus > 0 && (
              <span className="text-xs font-bold text-orange-500 uppercase tracking-widest animate-pulse">
                ⚡ Time Bonus +{timeBonus} XP
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-border-default rounded-2xl p-6 mb-8 shadow-sm">
        {isPassed ? (
          <div className="space-y-4">
            {levelUp ? (
              <div className="animate-in slide-in-from-top duration-700">
                <p className="text-xs font-bold text-green-primary mb-3 uppercase tracking-widest">Level Up Unlocked!</p>
                <div className="flex items-center justify-center gap-4 bg-bg-subtle p-4 rounded-xl">
                  <div className="text-center">
                    <LevelBadge level={level} />
                    <p className="text-[10px] mt-1 text-text-muted uppercase">Selesai</p>
                  </div>
                  <span className="text-2xl text-green-primary animate-pulse">➜</span>
                  <div className="text-center">
                    <LevelBadge level={nextLevel} />
                    <p className="text-[10px] mt-1 text-green-primary font-bold uppercase">Terbuka</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-text-primary font-medium">
                  Selamat! Kamu mencapai ambang batas XP untuk level <span className="capitalize text-green-primary">{nextLevel}</span>.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-text-muted">
                  <span>Progres XP</span>
                  <span>Menuju {nextLevel}</span>
                </div>
                <div className="w-full bg-bg-subtle h-3 rounded-full overflow-hidden border border-border-default">
                  <div 
                    className="bg-green-primary h-full transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min((totalXP / currentThreshold) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-text-secondary">
                  Kumpulkan lebih banyak XP untuk naik ke level <span className="capitalize font-bold">{nextLevel}</span>.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-text-primary leading-relaxed">
              Ups, skor kamu masih di bawah <span className="font-bold text-orange-600">80%</span>. Yuk, review materi lagi atau coba chat AI untuk bagian yang sulit!
            </p>
            <div className="flex gap-2 justify-center">
              <Link href={`/chat/${docId}`}>
                <Button variant="ghost" size="sm">Review dengan AI</Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {isPassed && level !== 'advanced' && onNextLevel && (
          <Button onClick={onNextLevel} className="w-full py-4 text-lg font-bold">
            Lanjut ke Level {nextLevel.charAt(0).toUpperCase() + nextLevel.slice(1)}
          </Button>
        )}
        
        {!isPassed && (
          <Button onClick={onRetry} className="w-full py-4 text-lg font-bold">
            Coba Lagi Level Ini
          </Button>
        )}

        <Link href="/dashboard" className="w-full">
          <Button variant="secondary" className="w-full">
            Kembali ke Dashboard
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default QuizResult
