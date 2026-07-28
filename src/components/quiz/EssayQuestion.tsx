import React, { useState } from 'react'
import { Sparkles, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react'
import Button from '../ui/Button'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CriteriaBreakdownItem } from '@/types'

interface EssayQuestionProps {
  questionText: string
  onSubmit: (answer: string) => void
  isSubmitting: boolean
  isAnswered: boolean
  score?: number
  feedback?: string
  criteriaBreakdown?: CriteriaBreakdownItem[]
}

/**
 * Menentukan tier visual berdasarkan partial score (polytomous, 0-100).
 * Threshold mengikuti makna politomus di prompt grading.
 */
function getScoreTier(partialScore: number): {
  icon: React.ReactNode
  barClass: string
  labelClass: string
  label: string
} {
  if (partialScore >= 75) {
    return {
      icon: <CheckCircle2 size={18} className="text-success-text shrink-0 mt-0.5" />,
      barClass: 'bg-success-text',
      labelClass: 'text-success-text',
      label: 'Terpenuhi',
    }
  }
  if (partialScore >= 50) {
    return {
      icon: <CheckCircle2 size={18} className="text-success-text shrink-0 mt-0.5" />,
      barClass: 'bg-success-text',
      labelClass: 'text-success-text',
      label: 'Sebagian Besar',
    }
  }
  if (partialScore >= 25) {
    return {
      icon: <AlertCircle size={18} className="text-warning-text shrink-0 mt-0.5" />,
      barClass: 'bg-warning-text',
      labelClass: 'text-warning-text',
      label: 'Sebagian Kecil',
    }
  }
  return {
    icon: <XCircle size={18} className="text-danger-text shrink-0 mt-0.5" />,
    barClass: 'bg-danger-text',
    labelClass: 'text-danger-text',
    label: 'Belum Terpenuhi',
  }
}

const EssayQuestion: React.FC<EssayQuestionProps> = ({
  questionText,
  onSubmit,
  isSubmitting,
  isAnswered,
  score,
  feedback,
  criteriaBreakdown,
}) => {
  const [answer, setAnswer] = useState('')

  const handleSubmit = () => {
    if (answer.trim().length > 5) {
      onSubmit(answer)
    }
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-bg-surface/80 rounded-3xl p-6 border-2 border-border-subtle shadow-sm focus-within:border-green-primary/50 transition-colors">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={isAnswered || isSubmitting}
          placeholder="Tuliskan argumen atau jawaban analisis kamu di sini..."
          className="w-full min-h-[150px] bg-transparent resize-y outline-none text-text-primary text-base placeholder:text-text-secondary/50 font-medium disabled:opacity-70"
        />

        {!isAnswered && (
          <div className="flex justify-end mt-4 pt-4 border-t border-border-subtle/50">
            <Button
              onClick={handleSubmit}
              disabled={answer.trim().length < 5 || isSubmitting}
              className="bg-green-primary text-text-primary font-bold rounded-full px-6 py-2.5 flex items-center gap-2 disabled:bg-border-subtle"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Menilai...
                </>
              ) : (
                'Kirim Jawaban'
              )}
            </Button>
          </div>
        )}
      </div>

      {isAnswered && feedback && (
        <div className="w-full bg-ai-bg/20 rounded-2xl border-l-4 border-ai-accent p-6 md:p-8 relative mt-2 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-ai-accent" />
              <h4 className="text-xs font-black text-ai-text-muted uppercase tracking-widest">
                AI Evaluation Result
              </h4>
            </div>
            {score !== undefined && (
              <div className="bg-white rounded-full px-4 py-1.5 shadow-sm border border-border-subtle flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-primary" />
                <span className="font-bold text-text-primary text-sm">
                  Skor: {score}/100
                </span>
              </div>
            )}
          </div>

          <div className="text-sm md:text-base text-text-secondary leading-relaxed font-medium space-y-1 mb-6">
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
              {feedback}
            </ReactMarkdown>
          </div>

          {/* Criteria Breakdown — Partial Score Progress Bar */}
          {criteriaBreakdown && criteriaBreakdown.length > 0 && (
            <div className="pt-4 border-t border-border-subtle/60">
              <h5 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
                Breakdown Rubrik Penilaian (Partial Credit):
              </h5>
              <div className="space-y-2.5">
                {criteriaBreakdown.map((item, index) => {
                  const partialScore = item.partialScore ?? (item.fulfilled ? 100 : 0)
                  const tier = getScoreTier(partialScore)
                  return (
                    <div
                      key={index}
                      className="p-3.5 rounded-xl border border-border-subtle bg-bg-surface/60"
                    >
                      <div className="flex items-start gap-3">
                        {tier.icon}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <span className="text-xs md:text-sm font-bold text-text-primary">
                              {item.criterion}
                            </span>
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-bg-base border border-border-subtle text-text-muted shrink-0">
                              Bobot: {item.weight}%
                            </span>
                          </div>

                          {/* Progress bar partial score */}
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex-1 h-2 bg-bg-base rounded-full overflow-hidden">
                              <div
                                className={`h-full ${tier.barClass} rounded-full transition-all duration-700 ease-out`}
                                style={{ width: `${partialScore}%` }}
                              />
                            </div>
                            <span className={`text-[11px] font-bold ${tier.labelClass} shrink-0 w-16 text-right`}>
                              {partialScore}/100
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-semibold uppercase tracking-wide ${tier.labelClass}`}>
                              {tier.label}
                            </span>
                            {item.note && (
                              <span className="text-[11px] md:text-xs text-text-muted">
                                — {item.note}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default EssayQuestion