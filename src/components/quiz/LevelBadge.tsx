import React from 'react'
import { QuizLevel } from '@/types'

interface LevelBadgeProps {
  level: QuizLevel
  className?: string
  size?: 'sm' | 'md'
}

const LevelBadge: React.FC<LevelBadgeProps> = ({ level, className = '', size = 'md' }) => {
  const styles = {
    beginner: 'bg-green-100 text-green-700 border-green-200',
    intermediate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    advanced: 'bg-red-100 text-red-700 border-red-200',
  }

  const labels = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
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
