import React from 'react'
import { Medal, Lock } from 'lucide-react'
import { QuizLevel } from '@/types'

interface LeagueCardProps {
  level: QuizLevel
  isActive: boolean
  isLocked: boolean
  title: string
  description: string
  currentXp: number
  targetXp: number
  requiredXp?: number
  onClick: () => void
}

export function LeagueCard({
  level,
  isActive,
  isLocked,
  title,
  description,
  currentXp,
  targetXp,
  requiredXp,
  onClick
}: LeagueCardProps) {
  const getTheme = () => {
    switch (level) {
      case 'beginner':
        return {
          bg: 'bg-bronze-bg',
          text: 'text-bronze-text',
          border: 'border-bronze-border',
          icon: <Medal size={24} className="text-bronze-text" />,
          progress: 'bg-bronze-text'
        }
      case 'intermediate':
        return {
          bg: 'bg-silver-bg',
          text: 'text-silver-text',
          border: 'border-silver-border',
          icon: <Medal size={24} className="text-silver-text" />,
          progress: 'bg-silver-text'
        }
      case 'advanced':
        return {
          bg: 'bg-gold-bg',
          text: 'text-gold-text',
          border: 'border-gold-border',
          icon: <Medal size={24} className="text-gold-text" />,
          progress: 'bg-gold-text'
        }
    }
  }

  const theme = getTheme()
  const progressPercent = Math.min(100, Math.max(0, (currentXp / targetXp) * 100))
  const remainingXp = Math.max(0, targetXp - currentXp)

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`relative w-full text-left p-6 md:p-8 rounded-3xl transition-all duration-300 group ${
        isActive
          ? 'bg-bg-surface shadow-xl shadow-brand-primary/10 ring-1 ring-border-subtle hover:-translate-y-1'
          : 'bg-bg-subtle/50 border border-transparent'
      } ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-bg-surface hover:shadow-md'}`}
    >
      <div className="flex justify-between items-start mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${theme.bg}`}>
          {theme.icon}
        </div>
        {isActive && (
          <span className="bg-green-soft text-green-primary px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
            ACTIVE
          </span>
        )}
      </div>

      <h3 className="text-xl md:text-2xl font-bold text-text-primary mb-3">{title}</h3>
      <p className="text-text-secondary text-sm md:text-base leading-relaxed h-16 line-clamp-3 mb-8">
        {description}
      </p>

      {/* Progress Bar Area */}
      <div className="space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-text-muted text-xs font-bold uppercase tracking-wider">XP Progress</span>
          <div className="text-right">
            <span className={`text-lg font-bold ${isActive ? 'text-green-primary' : 'text-text-primary'}`}>
              {currentXp}
            </span>
            <span className="text-text-muted font-medium text-sm">/{targetXp}</span>
          </div>
        </div>
        
        <div className="h-2 bg-bg-tint rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ease-out ${isActive ? 'bg-green-primary' : theme.progress}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {isActive && remainingXp > 0 && (
          <p className="text-text-muted text-xs font-medium mt-3">
            {remainingXp} XP more to reach next tier
          </p>
        )}
      </div>

      {isLocked && requiredXp && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-base/20 backdrop-blur-[2px] rounded-3xl z-10">
          <div className="bg-bg-surface px-4 py-2.5 rounded-full shadow-lg border border-border-subtle flex items-center gap-2">
            <Lock size={16} className="text-text-muted" />
            <span className="text-text-primary font-bold text-sm">{requiredXp} XP Required</span>
          </div>
        </div>
      )}
    </button>
  )
}
