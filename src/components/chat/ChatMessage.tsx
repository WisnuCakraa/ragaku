import React, { useState } from 'react'
import { Info, X } from 'lucide-react'
import { ChatMessage as ChatMessageType } from '@/types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface ChatMessageProps {
  message: ChatMessageType
}

function SourcePagesBadge({ pages }: { pages: number[] }) {
  const [showInfo, setShowInfo] = useState(false)
  return (
    <div className="mt-2 pt-2 border-t border-border-default/50 flex flex-wrap gap-1">
      <div className="flex items-center gap-1.5 w-full mb-1">
        <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">
          Sumber:
        </span>
        <button
          type="button"
          onClick={() => setShowInfo((s) => !s)}
          className="text-text-muted hover:text-text-primary transition-colors"
          aria-label="Informasi nomor halaman"
        >
          <Info size={12} />
        </button>
      </div>
      {showInfo && (
        <div className="w-full mb-1 p-2 rounded-lg bg-bg-subtle border border-border-default text-[10px] text-text-secondary leading-relaxed flex items-start gap-2">
          <span className="flex-1">
            Nomor halaman mengikuti <strong className="text-text-primary">urutan fisik PDF</strong> (termasuk halaman cover, daftar isi, kata pengantar). Buka halaman tersebut di PDF viewer untuk verifikasi.
          </span>
          <button
            type="button"
            onClick={() => setShowInfo(false)}
            className="shrink-0 text-text-muted hover:text-text-primary"
            aria-label="Tutup info"
          >
            <X size={10} />
          </button>
        </div>
      )}
      {pages.map((page) => (
        <span
          key={page}
          className="bg-bg-subtle text-text-secondary px-1.5 py-0.5 rounded text-[10px] font-medium border border-border-default"
        >
          Hal. {page}
        </span>
      ))}
    </div>
  )
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user'

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-4`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${isUser
          ? 'bg-green-primary text-white rounded-tr-none'
          : 'bg-white text-text-primary border border-border-default rounded-tl-none'
          }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        ) : (
          <div className="space-y-2 leading-relaxed text-text-primary">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-text-primary">{children}</strong>,
                code: ({ children }) => (
                  <code className="bg-bg-subtle text-text-primary px-1.5 py-0.5 rounded text-xs font-mono border border-border-default">
                    {children}
                  </code>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {!isUser && message.source_pages && message.source_pages.length > 0 && (
          <SourcePagesBadge pages={message.source_pages} />
        )}
      </div>
      <span className="text-[10px] text-text-muted mt-1 px-1">
        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  )
}

export default ChatMessage