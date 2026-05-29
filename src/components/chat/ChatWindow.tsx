import React, { useRef, useEffect } from 'react'
import { ChatMessage as ChatMessageType } from '@/types'
import ChatMessage from './ChatMessage'

interface ChatWindowProps {
  messages: ChatMessageType[]
  isLoading: boolean
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  return (
    <div 
      ref={scrollRef}
      className="grow overflow-y-auto p-4 sm:p-6 space-y-2 scroll-smooth bg-bg-subtle/30"
    >
      <div className="max-w-4xl mx-auto w-full">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-60">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-bold text-text-primary mb-2">Mulai bertanya tentang materimu!</h3>
            <p className="max-w-xs text-text-secondary text-sm">
              AI sudah mempelajari dokumenmu. Tanyakan apa saja untuk mulai belajar.
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            
            {isLoading && (
              <div className="flex items-start mb-4 animate-in fade-in duration-300">
                <div className="bg-white border border-border-default rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 bg-green-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-green-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-green-primary/60 rounded-full animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default ChatWindow
