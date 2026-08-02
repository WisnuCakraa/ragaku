import React from 'react'
import { Check, X, Circle } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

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
  let bgColor = 'bg-bg-surface'
  let borderColor = 'border-border-default'
  let textColor = 'text-text-primary'
  let Icon = Circle

  if (isCorrect) {
    if (isSelected) {
      bgColor = 'bg-success-bg'
      borderColor = 'border-success-text'
      textColor = 'text-success-text'
      Icon = Check
    } else {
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

  const letterPrefix = `${String.fromCharCode(65 + index)}) `
  const displayOption = option.match(/^[A-Z]\)/) ? option : `${letterPrefix}${option}`

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left px-4 sm:px-6 py-4 sm:py-5 rounded-3xl sm:rounded-4xl border-2 transition-all duration-300 ${bgColor} ${borderColor} ${textColor} ${!disabled ? 'hover:border-green-primary/50 hover:bg-bg-subtle' : ''
        } font-bold relative overflow-hidden group flex items-center justify-between shadow-sm`}
    >
      <div className="text-base sm:text-lg flex-1 mr-3 sm:mr-4">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => <span>{children}</span>,
            strong: ({ children }) => <strong className="font-extrabold">{children}</strong>,
            em: ({ children }) => <em>{children}</em>,
            code: ({ children }) => (
              <code className="bg-bg-subtle px-1.5 py-0.5 rounded text-sm font-mono border border-border-default">
                {children}
              </code>
            ),
          }}
        >
          {displayOption}
        </ReactMarkdown>
      </div>

      <div
        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center shrink-0 ${isCorrect ? 'bg-success-text text-bg-base' :
          isWrong ? 'bg-danger-text text-bg-base' :
            'border-2 border-border-default text-transparent'
          }`}
      >
        <Icon size={12} className={isCorrect || isWrong ? 'text-bg-base' : 'text-transparent'} strokeWidth={3} />
      </div>
    </button>
  )
}

export default QuizOption
