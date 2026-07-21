// organisms/GeneratingQuizLoader.tsx
// Full-screen loading state shown while a quiz is being generated from a PDF.
//
// Atomic breakdown:
//   atoms used: LoadingStepIndicator, AiTipCard
//   organisms:  this file (self-contained, manages no global state)
//
// Props:
//   fileName    — optional PDF filename shown in the subtitle
//   currentStep — 0-based index of the active step (0 = Parsing, 1 = Extracting, 2 = Finalizing)

'use client'

import { Sparkles, FileText, CircleHelp } from 'lucide-react'
import { LoadingStepIndicator, StepStatus } from '../atoms/LoadingStepIndicator'
import { AiTipCard } from '../atoms/AiTipCard'

// ── Constants ──────────────────────────────────────────────

const STEPS = [
  { label: 'Parsing PDF' },
  { label: 'Extracting Concepts' },
  { label: 'Finalizing' },
] as const

const AI_TIP = 'Focused study sessions increase retention by 40%.'

const PROGRESS_WIDTH_MAP: Record<number, string> = {
  0: 'w-1/4',
  1: 'w-2/3',
  2: 'w-11/12',
}

interface GeneratingQuizLoaderProps {
  fileName?: string
  currentStep?: number
}


export function GeneratingQuizLoader({
  fileName,
  currentStep = 0,
}: GeneratingQuizLoaderProps) {

  const getStepStatus = (index: number): StepStatus => {
    if (index < currentStep) return 'done'
    if (index === currentStep) return 'active'
    return 'pending'
  }

  const progressWidth = PROGRESS_WIDTH_MAP[currentStep] ?? 'w-1/4'

  return (
    <div className="relative min-h-screen bg-bg-base text-text-primary font-sans flex items-center justify-center overflow-hidden">

      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-green-muted/20 rounded-full blur-[100px] animate-pulse" />
        <div
          className="absolute -bottom-24 -right-24 w-[30rem] h-[30rem] bg-ai-bg/20 rounded-full blur-[120px] animate-pulse"
          style={{ animationDelay: '1.5s' }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-bg-elevated/40 rounded-full blur-[150px]" />
      </div>

      <main className="relative z-10 flex flex-col items-center max-w-2xl px-6 text-center">

        <div className="relative mb-12" role="status" aria-label="Generating quiz">
          <div className="w-48 h-48 rounded-full border-[6px] border-bg-elevated relative flex items-center justify-center">

            <div
              className="absolute inset-0 rounded-full border-[6px] border-t-green-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"
              style={{ animationDuration: '3s' }}
            />

            <div className="w-32 h-32 rounded-full bg-bg-surface shadow-sm border border-border-subtle flex items-center justify-center">
              <div className="relative">
                <Sparkles size={48} className="text-green-primary fill-green-primary" />
                <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-green-soft rounded-full animate-ping" />
              </div>
            </div>
          </div>

          <div
            className="absolute -top-4 -right-4 w-12 h-12 bg-bg-elevated rounded-xl flex items-center justify-center shadow-sm border border-border-subtle animate-bounce"
            style={{ animationDuration: '2.5s' }}
            aria-hidden="true"
          >
            <FileText size={20} className="text-green-primary" />
          </div>

          <div
            className="absolute bottom-2 -left-6 w-10 h-10 bg-bg-elevated rounded-full flex items-center justify-center shadow-sm border border-border-subtle animate-bounce"
            style={{ animationDuration: '3s', animationDelay: '0.5s' }}
            aria-hidden="true"
          >
            <CircleHelp size={18} className="text-text-secondary" />
          </div>
        </div>

        <div className="space-y-4">
          <h1
            className="text-5xl md:text-6xl font-extrabold text-text-primary tracking-tight"
            style={{ fontFamily: 'Be Vietnam Pro', letterSpacing: '-0.02em' }}
          >
            Generating Quiz
          </h1>
          <p className="text-text-secondary text-lg md:text-xl font-medium leading-relaxed max-w-md mx-auto">
            {fileName ? (
              <>
                Analyzing{' '}
                <span className="text-text-accent font-semibold">{fileName}</span>{' '}
                and fetching smart questions...
              </>
            ) : (
              'Analyzing your PDF and fetching smart questions...'
            )}
          </p>
        </div>

        <div
          className="mt-14 w-64 h-2 bg-bg-elevated rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={0}
          aria-valuemax={2}
        >
          <div
            className={[
              'h-full bg-green-primary rounded-full transition-all duration-700 ease-out relative overflow-hidden',
              progressWidth,
            ].join(' ')}
          >
            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_ease-in-out_infinite]" />
          </div>
        </div>

        <div className="mt-6 flex gap-5 flex-wrap justify-center">
          {STEPS.map((step, i) => (
            <LoadingStepIndicator
              key={step.label}
              label={step.label}
              status={getStepStatus(i)}
            />
          ))}
        </div>

      </main>

      <div className="fixed bottom-12 left-12 z-10">
        <AiTipCard tip={AI_TIP} />
      </div>

    </div>
  )
}