import React from 'react'
import Link from 'next/link'
import { ArrowUpCircle, BookOpen, BadgeCheck, Zap, Sparkles, ArrowRight, XCircle } from 'lucide-react'
import { QuizLevel, QuizQuestion } from '@/types'
import { XP_THRESHOLDS } from '@/lib/xp'
import Button from '../ui/Button'

interface QuizResultProps {
  score: number
  level: QuizLevel
  levelUp: boolean
  xpEarned: number
  timeBonus: number
  onRetry: () => void
  totalQuestions?: number
  correctAnswers?: number
  isEssay?: boolean
  questions?: QuizQuestion[]
}

const QuizResult: React.FC<QuizResultProps> = ({
  score,
  level,
  levelUp,
  xpEarned,
  timeBonus,
  onRetry,
  totalQuestions,
  correctAnswers,
  isEssay,
  questions: quizQuestions = [],
}) => {
  const isPassed = score >= 80
  const totalXP = xpEarned + timeBonus

  // For essay: compute average score and mastery bonus from raw essay scores
  const essayRawSum = quizQuestions.reduce((sum, q) => sum + (q.essayScore ?? 0), 0)
  const essayAvgScore = quizQuestions.length > 0 ? Math.round(essayRawSum / quizQuestions.length) : 0
  const masteryBonus = xpEarned - essayRawSum

  // isPassed for essay uses the real average
  const effectiveScore = isEssay ? essayAvgScore : score
  const effectiveIsPassed = effectiveScore >= 80

  // Target XP for this tier — the cap for the rank progression bar.
  const currentThreshold = XP_THRESHOLDS[level].max

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[70vh] py-10 animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">

      {/* Header section */}
      <div className="text-center mb-10 flex flex-col items-center">
        {isPassed && (
          <div className="inline-flex items-center gap-1.5 bg-green-soft/30 px-3 py-1.5 rounded-full mb-4 border border-green-soft">
            <ArrowUpCircle size={14} className="text-green-primary" />
            <span className="text-xs font-bold text-green-primary tracking-widest uppercase">
              {levelUp ? 'New Rank!' : 'New Record!'}
            </span>
          </div>
        )}

        <h1
          className="text-6xl md:text-7xl font-extrabold text-text-primary tracking-tight mb-4"
          style={{ fontFamily: 'Be Vietnam Pro', letterSpacing: '-0.02em' }}
        >
          {effectiveIsPassed ? (levelUp ? 'LEVEL UP!' : 'GREAT JOB!') : 'KEEP TRYING!'}
        </h1>

        <p className="text-text-secondary text-lg max-w-lg mx-auto">
          {effectiveIsPassed
            ? <>You&apos;ve mastered the <span className="font-bold text-green-primary capitalize">{level}</span> module with flying colors.</>
            : <>Review the material again and you&apos;ll get it next time.</>
          }
        </p>
      </div>

      {/* Cards section */}
      <div className="flex flex-col md:flex-row gap-6 w-full mb-12 items-stretch">

        {/* Left Card: Final Score */}
        <div className="flex-1 bg-bg-surface rounded-4xl p-8 shadow-xl shadow-green-primary/5 border border-border-default flex flex-col justify-center">
          <div className="text-center mb-8">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2">Final Score</h3>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-7xl md:text-8xl font-black text-green-primary tracking-tighter leading-none">
                {totalXP}
              </span>
              <span className="text-2xl font-bold text-green-primary/80">XP</span>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between items-end mb-3">
              <span className="text-sm font-bold text-text-secondary">Rank Progression</span>
              <span className="text-sm font-bold text-green-primary">
                {totalXP} / {currentThreshold} XP
              </span>
            </div>

            <div className="h-3 bg-bg-tint rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-green-primary rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${Math.min((totalXP / currentThreshold) * 100, 100)}%` }}
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                {level === 'beginner' ? 'Beginner I' : level === 'intermediate' ? 'Intermediate I' : 'Advanced I'}
              </span>
              <span className="text-[10px] font-bold text-text-accent uppercase tracking-wider">
                {level === 'beginner' ? 'Beginner II' : level === 'intermediate' ? 'Intermediate II' : 'Advanced II'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Card: Performance Summary */}
        <div className="flex-1 bg-bg-subtle rounded-4xl p-8 border border-border-subtle flex flex-col">
          <h3 className="text-lg font-bold text-text-primary mb-6">Performance Summary</h3>

          <div className="space-y-5 mb-auto">
            {/* Accuracy / Correct Answers */}
            {!isEssay && totalQuestions !== undefined && correctAnswers !== undefined && (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center shadow-sm border border-border-default">
                      <BadgeCheck size={18} className="text-green-primary" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-text-primary">Correct Answers</h4>
                      <p className="text-[10px] text-text-secondary">Questions answered correctly</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-green-primary">
                    {correctAnswers} <span className="text-text-muted text-xs font-medium">/ {totalQuestions}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center shadow-sm border border-border-default">
                      <XCircle size={18} className="text-danger-text" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-text-primary">Incorrect Answers</h4>
                      <p className="text-[10px] text-text-secondary">Questions answered incorrectly</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-danger-text">
                    {totalQuestions - correctAnswers} <span className="text-text-muted text-xs font-medium">/ {totalQuestions}</span>
                  </span>
                </div>
              </>
            )}

            {isEssay && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center shadow-sm border border-border-default">
                    <BookOpen size={18} className="text-green-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text-primary">Average Score</h4>
                    <p className="text-[10px] text-text-secondary">Overall essay evaluation</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-text-primary">{essayAvgScore}%</span>
              </div>
            )}

            {isEssay ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center shadow-sm border border-border-default">
                    <Sparkles size={18} className="text-green-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text-primary">Mastery Bonus</h4>
                    <p className="text-[10px] text-text-secondary">Score ≥ 80 or ≥ 95 for extra XP</p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${masteryBonus > 0 ? 'text-green-primary' : 'text-text-muted'}`}>
                  {masteryBonus > 0 ? `+${masteryBonus} XP` : 'None'}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center shadow-sm border border-border-default">
                    <Zap size={18} className="text-green-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text-primary">Speed Bonus</h4>
                    <p className="text-[10px] text-text-secondary">Finished under time limit</p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${timeBonus > 0 ? 'text-green-primary' : 'text-text-muted'}`}>
                  {timeBonus > 0 ? `Achieved (+${timeBonus})` : 'Missed'}
                </span>
              </div>
            )}
          </div>

          {/* AI Tip */}
          <div className="mt-8 bg-bg-surface/60 backdrop-blur-md rounded-2xl p-4 flex gap-3 items-start border border-border-subtle">
            <Sparkles size={16} className="text-green-primary shrink-0 mt-0.5" />
            <p className="text-xs text-text-secondary italic font-medium leading-relaxed">
              &ldquo;Your reasoning speed improved by 15% compared to last week!&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="flex justify-center w-full">
        <Link href="/dashboard">
          <Button className="rounded-full px-8 py-6 flex items-center gap-3 text-sm font-bold shadow-lg shadow-green-primary/20">
            Return to Dashboard
            <ArrowRight size={18} />
          </Button>
        </Link>
      </div>

      {!isPassed && (
        <div className="mt-4">
          <Button variant="ghost" onClick={onRetry} className="text-text-muted hover:text-text-primary">
            Try Again
          </Button>
        </div>
      )}

    </div>
  )
}

export default QuizResult
