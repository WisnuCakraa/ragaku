import React from 'react'
import { QuizQuestion } from '@/types'
import QuizOption from './QuizOption'
import Button from '../ui/Button'
import { smartMatch } from '@/lib/rag/quiz-utils'

interface QuizCardProps {
  question: QuizQuestion
  currentIndex: number
  total: number
  onAnswer: (answer: string) => void
  onNext: () => void
  selectedAnswer: string | null
  isAnswered: boolean
}

const QuizCard: React.FC<QuizCardProps> = ({
  question,
  currentIndex,
  total,
  onAnswer,
  onNext,
  selectedAnswer,
  isAnswered,
}) => {
  const progress = ((currentIndex + 1) / total) * 100

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
            Soal {currentIndex + 1} dari {total}
          </span>
          <span className="text-xs font-bold text-brand-primary">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-2 w-full bg-bg-subtle rounded-full overflow-hidden">
          <div 
            className="h-full bg-brand-primary transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question */}
      <div className="mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary leading-tight">
          {question.question}
        </h2>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3 mb-8">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === option
          const isCorrect = isAnswered && smartMatch(option, question.answer, question.options)
          const isWrong = isAnswered && isSelected && !isCorrect

          return (
            <QuizOption
              key={option}
              option={option}
              index={index}
              isSelected={isSelected}
              isCorrect={isCorrect}
              isWrong={isWrong}
              onClick={() => onAnswer(option)}
              disabled={isAnswered}
            />
          )
        })}
      </div>

      {/* Explanation & Next Button */}
      {isAnswered && (
        <div className="animate-in fade-in zoom-in duration-300">
          <div className="bg-bg-subtle border border-border-base rounded-2xl p-6 mb-8">
            <h4 className="text-sm font-bold text-text-primary mb-2 flex items-center gap-2">
              <span className="text-lg">💡</span> Penjelasan AI
            </h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              {question.explanation}
            </p>
          </div>
          
          <Button 
            onClick={onNext}
            className="w-full py-6 text-lg font-bold shadow-lg shadow-brand-primary/20"
          >
            {currentIndex < total - 1 ? 'Soal Berikutnya' : 'Lihat Hasil Akhir'}
          </Button>
        </div>
      )}
    </div>
  )
}

export default QuizCard
