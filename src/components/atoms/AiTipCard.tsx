import { Lightbulb } from 'lucide-react'

interface AiTipCardProps {
  tip: string
}

export function AiTipCard({ tip }: AiTipCardProps) {
  return (
    <div className="hidden md:flex items-center gap-4 p-5 bg-bg-surface/70 backdrop-blur-xl rounded-lg shadow-sm border border-border-subtle">
      <div className="w-10 h-10 rounded-full bg-green-muted flex items-center justify-center flex-shrink-0">
        <Lightbulb size={18} className="text-green-primary" />
      </div>
      <div className="text-left">
        <p className="font-sans text-[0.65rem] uppercase tracking-widest text-text-muted font-bold mb-0.5">
          AI Tip
        </p>
        <p className="text-xs text-text-primary font-medium leading-relaxed max-w-[180px]">
          {tip}
        </p>
      </div>
    </div>
  )
}