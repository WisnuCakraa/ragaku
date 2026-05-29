import React from 'react'
import { ChatMessage as ChatMessageType } from '@/types'

interface ChatMessageProps {
  message: ChatMessageType
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user'
  
  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-4`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
          isUser
            ? 'bg-green-primary text-white rounded-tr-none'
            : 'bg-white text-text-primary border border-border-default rounded-tl-none'
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        
        {!isUser && message.source_pages && message.source_pages.length > 0 && (
          <div className="mt-2 pt-2 border-t border-border-default/50 flex flex-wrap gap-1">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block w-full mb-1">
              Sumber:
            </span>
            {message.source_pages.map((page) => (
              <span
                key={page}
                className="bg-bg-subtle text-text-secondary px-1.5 py-0.5 rounded text-[10px] font-medium border border-border-default"
              >
                Hal. {page}
              </span>
            ))}
          </div>
        )}
      </div>
      <span className="text-[10px] text-text-muted mt-1 px-1">
        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  )
}

export default ChatMessage
