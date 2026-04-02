import React from 'react'
import { QuizLevel } from '@/types'

interface LevelBadgeProps {
  level: QuizLevel
  className?: string
  size?: 'sm' | 'md'
}

const LevelBadge: React.FC<LevelBadgeProps> = ({ level, className = '', size = 'md' }) => {
  const styles = {
    beginner: 'bg-orange-50 text-orange-700 border-orange-200 shadow-sm shadow-orange-100', // Bronze
    intermediate: 'bg-slate-50 text-slate-700 border-slate-200 shadow-sm shadow-slate-100', // Silver
    advanced: 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm shadow-amber-100', // Gold
  }

  const labels = {
    beginner: '🥉 Bronze',
    intermediate: '🥈 Silver',
    advanced: '🥇 Gold',
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-0.5 text-xs',
  }

  return (
    <span 
      className={`inline-flex items-center rounded-full font-semibold border ${styles[level]} ${sizeClasses[size]} ${className}`}
    >
      {labels[level]}
    </span>
  )
}

export default LevelBadge
