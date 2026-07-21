import React from 'react'
import { Timer, Zap, Sparkles } from 'lucide-react'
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
    <div className="w-full max-w-4xl mx-auto bg-bg-surface md:bg-bg-subtle/40 rounded-[2.5rem] p-6 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header: Timer & Progress */}
      <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-6 mb-12">
        
        {/* Left: Timer & Bonus Pills */}
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-full px-5 py-2.5 shadow-sm border border-border-subtle flex items-center gap-3">
            <Timer size={18} className="text-danger-text" strokeWidth={2.5} />
            <span className="font-bold text-text-primary text-lg">
              {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>
          
          {isBonusActive && (
            <div className="bg-amber-400 rounded-full px-4 py-2.5 shadow-sm flex items-center gap-2">
              <Zap size={16} className="text-black fill-black" />
              <span className="text-xs font-bold text-black uppercase tracking-widest">
                Speed Bonus: 2X XP
              </span>
            </div>
          )}
        </div>

        {/* Right: Progress Bar */}
        <div className="w-full md:w-64">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-bold text-text-secondary">
              Question {currentIndex + 1} of {total}
            </span>
            <span className="text-xs font-bold text-green-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className="h-2.5 w-full bg-border-subtle rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="mb-10 pl-2">
        <h2 className="text-2xl md:text-3xl font-bold text-text-primary leading-tight">
          {question.question}
        </h2>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-4 mb-10">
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
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 flex flex-col items-end">
          
          {/* AI Explanation Card */}
          <div className="w-full bg-ai-bg/20 rounded-2xl rounded-l-none border-l-4 border-ai-accent p-6 md:p-8 mb-8 relative">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={18} className="text-ai-accent" />
              <h4 className="text-xs font-black text-ai-text-muted uppercase tracking-widest">
                AI Explanation
              </h4>
            </div>
            <p className="text-sm md:text-base text-text-secondary leading-relaxed font-medium">
              {question.explanation}
            </p>
          </div>
          
          <Button 
            onClick={onNext}
            className="px-10 py-5 text-base font-bold shadow-lg shadow-green-primary/20 rounded-full bg-green-primary hover:bg-green-hover text-white"
          >
            {currentIndex < total - 1 ? 'Next Question' : 'View Results'}
          </Button>
        </div>
      )}
    </div>
  )
}

export default QuizCard
