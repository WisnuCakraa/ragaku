import React, { useState, useRef, useEffect } from 'react'
import { BookOpen, GraduationCap, Lightbulb, Search, Send } from 'lucide-react'

interface ChatInputProps {
  onSend: (text: string) => void
  disabled: boolean
}

// Quick prompt definitions.
// `autoSend: true` → immediately send without user editing.
// `autoSend: false` → fill the textarea so the user can complete the prompt.
const QUICK_PROMPTS = [
  {
    label: 'Ringkasan',
    icon: BookOpen,
    prompt: 'Buatkan ringkasan materi ini secara menyeluruh dengan poin-poin penting.',
    autoSend: true,
  },
  {
    label: 'Persiapan Ujian',
    icon: GraduationCap,
    prompt:
      'Apa saja materi yang berpotensi masuk ujian? Kasih beberapa poin penting yang harus dipelajari.',
    autoSend: true,
  },
  {
    label: 'Jelaskan Konsep',
    icon: Lightbulb,
    prompt: 'Jelaskan konsep ',
    autoSend: false,
  },
  {
    label: 'Cari Topik',
    icon: Search,
    prompt: 'Halaman mana yang membahas tentang ',
    autoSend: false,
  },
]

const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [text])

  const handleSend = (overrideText?: string) => {
    const message = overrideText ?? text
    if (message.trim() && !disabled) {
      onSend(message)
      setText('')
    }
  }

  const handleQuickPrompt = (prompt: string, autoSend: boolean) => {
    if (disabled) return

    if (autoSend) {
      handleSend(prompt)
    } else {
      setText(prompt)
      // Focus textarea and move cursor to end so user can type immediately
      setTimeout(() => {
        textareaRef.current?.focus()
        const len = prompt.length
        textareaRef.current?.setSelectionRange(len, len)
      }, 0)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="bg-bg-surface border-t border-border-default p-4">
      <div className="max-w-4xl mx-auto">
        {/* Quick Prompt Chips */}
        <div className="flex flex-wrap gap-2 mb-3">
          {QUICK_PROMPTS.map((qp) => {
            const Icon = qp.icon
            return (
              <button
                key={qp.label}
                onClick={() => handleQuickPrompt(qp.prompt, qp.autoSend)}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-border-default bg-bg-subtle/50 text-text-secondary hover:bg-green-soft hover:text-green-primary hover:border-green-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icon size={14} className="shrink-0" />
                {qp.label}
              </button>
            )
          })}
        </div>

        {/* Text Input + Send Button */}
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tanyakan sesuatu tentang materi ini..."
            className="grow resize-none max-h-32 border border-border-default rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-primary/20 focus:border-green-primary transition-all bg-bg-subtle/50"
            rows={1}
            disabled={disabled}
          />
          <button
            onClick={() => handleSend()}
            disabled={!text.trim() || disabled}
            className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${!text.trim() || disabled
              ? 'bg-bg-subtle text-text-muted'
              : 'bg-green-primary text-bg-base shadow-md hover:shadow-lg active:scale-95'
              }`}
          >
            <Send size={18} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatInput