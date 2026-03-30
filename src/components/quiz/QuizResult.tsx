import React from 'react'
import Link from 'next/link'
import { QuizLevel } from '@/types'
import Button from '../ui/Button'
import LevelBadge from './LevelBadge'

interface QuizResultProps {
  score: number
  level: QuizLevel
  levelUp: boolean
  onRetry: () => void
  docId: string
}

const QuizResult: React.FC<QuizResultProps> = ({
  score,
  level,
  levelUp,
  onRetry,
  docId,
}) => {
  const isPassed = score >= 80
  
  const getNextLevel = (current: QuizLevel): QuizLevel => {
    if (current === 'beginner') return 'intermediate'
    if (current === 'intermediate') return 'advanced'
    return 'advanced'
  }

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
        <p className="text-text-secondary">
          Kamu menyelesaikan kuis level <LevelBadge level={level} />
        </p>
      </div>

      <div className="bg-white border border-border-base rounded-2xl p-6 mb-8 shadow-sm">
        {isPassed ? (
          <div className="space-y-4">
            {levelUp ? (
              <div className="animate-in slide-in-from-top duration-700">
                <p className="text-sm font-medium text-text-secondary mb-1 uppercase tracking-wider">Level Unlocked!</p>
                <div className="flex items-center justify-center gap-2">
                  <LevelBadge level={level} />
                  <span className="text-text-muted">→</span>
                  <LevelBadge level={getNextLevel(level)} />
                </div>
                <p className="mt-4 text-sm text-text-primary font-medium">
                  Selamat! Kamu sekarang bisa mencoba kuis level {getNextLevel(level)}.
                </p>
              </div>
            ) : (
              <p className="text-sm text-text-primary font-medium">
                {level === 'advanced' 
                  ? 'Kamu sudah menguasai level tertinggi materi ini! 🏆' 
                  : 'Skor yang bagus! Tingkatkan terus pemahamanmu.'}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-text-primary">
              Ups, skor kamu masih di bawah 80%. Yuk, review materi lagi atau coba chat AI untuk bagian yang sulit!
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
        <Button onClick={onRetry} variant="secondary" className="w-full">
          Coba Lagi
        </Button>
        <Link href="/dashboard" className="w-full">
          <Button className="w-full">
            Kembali ke Dashboard
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default QuizResult
