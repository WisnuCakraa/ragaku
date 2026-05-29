import React from 'react'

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

  if (isCorrect) {
    if (isSelected) {
      bgColor = 'bg-green-50'
      borderColor = 'border-green-500'
      textColor = 'text-green-700'
    } else {
      // Correct but not selected (user chosen wrong answer)
      // Use opacity as requested by user
      bgColor = 'bg-green-50/30'
      borderColor = 'border-green-500/30'
      textColor = 'text-green-700/60'
    }
  } else if (isWrong) {
    bgColor = 'bg-red-50'
    borderColor = 'border-red-500'
    textColor = 'text-red-700'
  } else if (isSelected) {
    bgColor = 'bg-blue-50'
    borderColor = 'border-green-primary'
    textColor = 'text-green-primary'
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${bgColor} ${borderColor} ${textColor} ${
        !disabled ? 'hover:border-green-primary/50 hover:bg-bg-subtle' : ''
      } font-medium relative overflow-hidden group`}
    >
      <div className="flex items-center gap-3">
        <div 
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
            isSelected || isCorrect || isWrong 
            ? borderColor 
            : 'border-border-default group-hover:border-green-primary/30'
          }`}
        >
          {isCorrect ? (
            <span className="text-xs">✓</span>
          ) : isWrong ? (
            <span className="text-xs">✕</span>
          ) : (
            <span className="text-[10px] font-bold">
              {String.fromCharCode(65 + index)}
            </span>
          )}
        </div>
        <span className="text-sm">{option}</span>
      </div>
    </button>
  )
}

export default QuizOption
