// atoms/LoadingStepIndicator.tsx
// Single step pill — e.g. "Parsing PDF", "Extracting Concepts"

export type StepStatus = 'active' | 'pending' | 'done'

interface LoadingStepIndicatorProps {
  label: string
  status: StepStatus
}

export function LoadingStepIndicator({ label, status }: LoadingStepIndicatorProps) {
  const isActive = status === 'active' || status === 'done'

  return (
    <span
      className={[
        'font-sans text-[0.7rem] uppercase tracking-widest font-bold flex items-center gap-1.5 transition-colors duration-300',
        isActive ? 'text-text-accent' : 'text-text-muted',
      ].join(' ')}
    >
      <span
        className={[
          'w-1.5 h-1.5 rounded-full transition-colors duration-300',
          isActive ? 'bg-green-primary' : 'bg-border-subtle',
        ].join(' ')}
      />
      {label}
    </span>
  )
}