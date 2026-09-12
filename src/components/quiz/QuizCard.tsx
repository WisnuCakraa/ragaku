import React from 'react'
import { Timer, Zap, Sparkles } from 'lucide-react'
import { QuizQuestion, QuizLevel } from '@/types'
import { QUIZ_CONFIG } from '@/hooks/useQuiz'
import QuizOption from './QuizOption'
import EssayQuestion from './EssayQuestion'
import Button from '../ui/Button'
import { smartMatch } from '@/lib/rag/quiz-utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface QuizCardProps {
  question: QuizQuestion
  currentIndex: number
  total: number
  level: QuizLevel
  timeLeft: number
  onAnswer: (answer: string) => void
  onNext: () => void
  selectedAnswer: string | null
  isAnswered: boolean
  isGradingEssay?: boolean
  essayScore?: number
  essayFeedback?: string
}

const QuizCard: React.FC<QuizCardProps> = ({
  question,
  currentIndex,
  total,
  level,
  timeLeft,
  onAnswer,
  onNext,
  selectedAnswer,
  isAnswered,
  isGradingEssay = false,
  essayScore,
  essayFeedback,
}) => {
  const progress = ((currentIndex + 1) / total) * 100
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const isBonusActive = timeLeft >= (QUIZ_CONFIG[level]?.bonusThreshold || 30)
  const isEssay = question.type === 'essay'

  return (
    <div className="w-full max-w-4xl mx-auto bg-bg-surface md:bg-bg-subtle/40 rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-6 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Header */}
      <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-3">
          {!isEssay && (
            <>
              <div className="bg-bg-surface rounded-full px-3 sm:px-5 py-2 sm:py-2.5 shadow-sm border border-border-subtle flex items-center gap-2 sm:gap-3">
                <Timer size={16} className="text-danger-text sm:hidden" strokeWidth={2.5} />
                <Timer size={18} className="text-danger-text hidden sm:block" strokeWidth={2.5} />
                <span className="font-bold text-text-primary text-base sm:text-lg">
                  {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                </span>
              </div>
              {isBonusActive && (
                <div className="bg-warning-bg rounded-full px-3 sm:px-4 py-2 sm:py-2.5 shadow-sm flex items-center gap-2 border border-warning-border">
                  <Zap size={14} className="text-warning-text fill-warning-text sm:hidden" />
                  <Zap size={16} className="text-warning-text fill-warning-text hidden sm:block" />
                  <span className="text-[10px] sm:text-xs font-bold text-warning-text uppercase tracking-widest">Speed Bonus</span>
                </div>
              )}
            </>
          )}
          {/* Essay badge */}
          {isEssay && (
            <div className="bg-ai-bg/30 border border-ai-accent/30 rounded-full px-4 py-2 flex items-center gap-2">
              <Sparkles size={14} className="text-ai-accent" />
              <span className="text-xs font-bold text-ai-text-muted uppercase tracking-widest">Essay — AI Graded</span>
            </div>
          )}
        </div>

        <div className="w-full md:w-64">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs font-bold text-text-secondary">Question {currentIndex + 1} of {total}</span>
            <span className="text-xs font-bold text-green-primary">{Math.round(progress)}% Complete</span>
          </div>
          <div className="h-2.5 w-full bg-border-subtle rounded-full overflow-hidden">
            <div className="h-full bg-green-primary rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Question text — formatted properly for Essay scenario vs Multiple Choice */}
      {isEssay ? (
        <div className="mb-8 p-6 md:p-8 bg-bg-surface/80 rounded-3xl border border-border-subtle shadow-sm">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="mb-4 last:mb-0 text-base md:text-lg font-normal leading-relaxed text-text-primary">{children}</p>,
              strong: ({ children }) => <strong className="font-bold text-text-primary mt-3 mb-1 block text-base md:text-lg">{children}</strong>,
              em: ({ children }) => <em>{children}</em>,
              ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-2 text-base md:text-lg font-normal text-text-primary">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-2 text-base md:text-lg font-normal text-text-primary">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              h3: ({ children }) => <h3 className="text-lg md:text-xl font-bold text-text-primary mt-4 mb-2">{children}</h3>,
            }}
          >
            {question.question}
          </ReactMarkdown>
        </div>
      ) : (
        <div className="mb-8 sm:mb-10 pl-2">
          <div className="text-lg sm:text-xl md:text-2xl font-bold text-text-primary leading-tight">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <span>{children}</span>,
                strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                em: ({ children }) => <em>{children}</em>,
              }}
            >
              {question.question}
            </ReactMarkdown>
          </div>
        </div>
      )}

      {/* Essay or Multiple Choice */}
      {isEssay ? (
        <EssayQuestion
          questionText={question.question}
          onSubmit={onAnswer}
          isSubmitting={isGradingEssay}
          isAnswered={isAnswered}
          score={essayScore}
          feedback={essayFeedback}
          criteriaBreakdown={question.criteriaBreakdown}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 mb-8 sm:mb-10">
          {(question.options ?? []).map((option, index) => {
            const isSelected = selectedAnswer === option
            const isCorrect = isAnswered && smartMatch(option, question.answer ?? '', question.options ?? [])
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
      )}

      {/* Explanation + Next for multiple choice */}
      {!isEssay && isAnswered && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-500 flex flex-col items-end">
          <div className="w-full bg-ai-bg/20 rounded-2xl rounded-l-none border-l-4 border-ai-accent p-6 md:p-8 mb-8 relative">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={18} className="text-ai-accent" />
              <h4 className="text-xs font-black text-ai-text-muted uppercase tracking-widest">AI Explanation</h4>
            </div>
            <div className="text-sm md:text-base text-text-secondary leading-relaxed font-medium space-y-1">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc pl-4 space-y-0.5">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-4 space-y-0.5">{children}</ol>,
                  li: ({ children }) => <li>{children}</li>,
                  strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
                }}
              >
                {question.explanation ?? ''}
              </ReactMarkdown>
            </div>
          </div>
          <Button onClick={onNext} className="px-10 py-5 text-base font-bold shadow-lg shadow-green-primary/20 rounded-full bg-green-primary hover:bg-green-hover text-bg-base">
            {currentIndex < total - 1 ? 'Next Question' : 'View Results'}
          </Button>
        </div>
      )}

      {/* Next button for essay (after grading) */}
      {isEssay && isAnswered && !isGradingEssay && (
        <div className="flex justify-end mt-6 animate-in fade-in duration-500">
          <Button onClick={onNext} className="px-10 py-5 text-base font-bold shadow-lg shadow-green-primary/20 rounded-full bg-green-primary hover:bg-green-hover text-bg-base">
            {currentIndex < total - 1 ? 'Next Question' : 'View Results'}
          </Button>
        </div>
      )}
    </div>
  )
}

export default QuizCard
