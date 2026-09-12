import React from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useSessionGuard } from '@/hooks/useSessionGuard'

export default function ExitConfirmModal() {
  const { pendingHref, confirmExit, cancelExit } = useSessionGuard()

  if (!pendingHref) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-bg-overlay/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={cancelExit}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-modal-title"
    >
      <div
        className="bg-bg-surface rounded-2xl shadow-xl border border-border-subtle max-w-md w-full p-6 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 mb-6">
          <div className="shrink-0 w-12 h-12 rounded-full bg-danger-bg border border-danger-border flex items-center justify-center">
            <AlertTriangle size={24} className="text-danger-text" />
          </div>
          <div className="flex-1">
            <h3 id="exit-modal-title" className="text-lg font-bold text-text-primary mb-1">
              Keluar dari sesi?
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Progres quiz/flashcard yang sedang berlangsung akan hilang dan tidak bisa dikembalikan. Yakin ingin keluar?
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end">
          <Button
            variant="secondary"
            onClick={cancelExit}
            className="px-6 py-2.5 rounded-full"
          >
            Lanjutkan Sesi
          </Button>
          <Button
            onClick={confirmExit}
            className="px-6 py-2.5 rounded-full bg-danger-text hover:bg-danger-hover text-bg-base font-bold"
          >
            Ya, Keluar
          </Button>
        </div>
      </div>
    </div>
  )
}