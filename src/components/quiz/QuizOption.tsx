import React from 'react'
import { Check, X, Circle } from 'lucide-react'

interface QuizOptionProps {
  option: string
  index: number
  isSelected: boolean
  isCorrect: boolean
  isWrong: boolean
  onClick: () => void
  disabled: boolean
}

const QuizOption: React.FC<QuizOptionProps> = ({
  option,
  index,
  isSelected,
  isCorrect,
  isWrong,
  onClick,
  disabled,
}) => {
  let bgColor = 'bg-white'
  let borderColor = 'border-border-default'
  let textColor = 'text-text-primary'
  let Icon = Circle

  if (isCorrect) {
    if (isSelected) {
      bgColor = 'bg-success-bg'
      borderColor = 'border-success-text' // Stronger border
      textColor = 'text-success-text'
      Icon = Check
    } else {
      // Correct but not selected (user chosen wrong answer)
      bgColor = 'bg-success-bg/30'
      borderColor = 'border-success-text/30'
      textColor = 'text-success-text'
      Icon = Check
    }
  } else if (isWrong) {
    bgColor = 'bg-danger-bg'
    borderColor = 'border-danger-text'
    textColor = 'text-danger-text'
    Icon = X
  } else if (isSelected) {
    bgColor = 'bg-info-bg'
    borderColor = 'border-info-border'
    textColor = 'text-info-text'
    Icon = Circle
  }

  // Add Letter Prefix (A, B, C, D)
  const letterPrefix = `${String.fromCharCode(65 + index)}) `
  
  // To avoid prefixing if it already has it (some PDFs might have it parsed)
  const displayOption = option.match(/^[A-Z]\)/) ? option : `${letterPrefix}${option}`

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left px-6 py-5 rounded-[2rem] border-2 transition-all duration-300 ${bgColor} ${borderColor} ${textColor} ${
        !disabled ? 'hover:border-green-primary/50 hover:bg-bg-subtle' : ''
      } font-bold relative overflow-hidden group flex items-center justify-between shadow-sm`}
    >
      <span className="text-lg">{displayOption}</span>
      
      <div 
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
          isCorrect ? 'bg-success-text text-white' : 
          isWrong ? 'bg-danger-text text-white' : 
          'border-2 border-border-default text-transparent'
        }`}
      >
        <Icon size={14} className={isCorrect || isWrong ? 'text-white' : 'text-transparent'} strokeWidth={3} />
      </div>
    </button>
  )
}

export default QuizOption
