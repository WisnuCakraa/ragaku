import React from 'react'
import { QuizQuestion } from '@/types'
import QuizOption from './QuizOption'
import Button from '../ui/Button'
import { smartMatch } from '@/lib/rag/quiz-utils'

interface QuizCardProps {
  question: QuizQuestion
  currentIndex: number
  total: number
  timeLeft: number
  onAnswer: (answer: string) => void
  onNext: () => void
  selectedAnswer: string | null
  isAnswered: boolean
}

const QuizCard: React.FC<QuizCardProps> = ({
  question,
  currentIndex,
  total,
  timeLeft,
  onAnswer,
  onNext,
  selectedAnswer,
  isAnswered,
}) => {
  const progress = ((currentIndex + 1) / total) * 100
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  
  const isBonusActive = timeLeft >= 90

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Progress & Timer */}
      <div className="mb-8 grid grid-cols-2 gap-4">
        <div className="bg-white border border-border-default rounded-xl p-3 shadow-sm">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Progres</span>
            <span className="text-[10px] font-bold text-green-primary">{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-bg-subtle rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-primary transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className={`rounded-xl p-3 shadow-sm border transition-colors duration-500 ${
          isBonusActive 
            ? 'bg-amber-50 border-amber-200 shadow-amber-100' 
            : 'bg-white border-border-default'
        }`}>
          <div className="flex justify-between items-center mb-1">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${
              isBonusActive ? 'text-amber-700' : 'text-text-muted'
            }`}>
              {isBonusActive ? '⚡ Time Bonus Active' : 'Sisa Waktu'}
            </span>
            <span className={`text-[10px] font-bold ${
              isBonusActive ? 'text-amber-700' : 'text-green-primary'
            }`}>
              {minutes}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>
          <div className="h-1.5 w-full bg-black/5 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 linear ${
                isBonusActive ? 'bg-amber-500' : 'bg-green-primary'
              }`}
              style={{ width: `${(timeLeft / 120) * 100}%` }}
            ></div>
          </div>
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
          <div className="bg-bg-subtle border border-border-default rounded-2xl p-6 mb-8">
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
