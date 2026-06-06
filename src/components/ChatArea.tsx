'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import type { Message, KnowledgeStore, SuggestionData } from '@/types'
import SuggestionCard from './SuggestionCard'

interface Props {
  messages: Message[]
  knowledge: KnowledgeStore
  onSendMessage: (content: string) => Promise<void>
  onSaveSuggestion: (content: string) => Promise<void>
  isLoading: boolean
}

// AI 응답에서 학습 제안 패턴 감지
function parseSuggestion(content: string, messageId: string): SuggestionData | null {
  const pattern = /학습 제안\s*[""""](.+?)[""""]\s*규칙으로 저장할까요\?/s
  const match = content.match(pattern)
  if (match) {
    return { content: match[1].trim(), messageId }
  }
  return null
}

export default function ChatArea({
  messages,
  knowledge,
  onSendMessage,
  onSaveSuggestion,
  isLoading,
}: Props) {
  const [input, setInput] = useState('')
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set())
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || isLoading) return
    setInput('')
    await onSendMessage(text)
  }, [input, isLoading, onSendMessage])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleDismiss = (messageId: string) => {
    setDismissedSuggestions((prev) => new Set([...prev, messageId]))
  }

  // knowledge prop is passed through to onSendMessage context — no direct use here
  void knowledge

  return (
    <div className="flex flex-col h-full">
      {/* 메시지 목록 */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-4 space-y-1">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="text-4xl mb-3">🤖</div>
            <p className="text-sm">안녕하세요! 무엇을 도와드릴까요?</p>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          const suggestion =
            !isUser && !dismissedSuggestions.has(msg.id)
              ? parseSuggestion(msg.content, msg.id)
              : null

          return (
            <div key={msg.id}>
              <div
                className={`flex items-end gap-2 px-4 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm flex-shrink-0">
                    🤖
                  </div>
                )}
                <div
                  className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                    isUser
                      ? 'bg-purple-600 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
              {suggestion && (
                <SuggestionCard
                  suggestion={suggestion}
                  onSave={async (content) => {
                    await onSaveSuggestion(content)
                    setDismissedSuggestions((prev) => new Set([...prev, msg.id]))
                  }}
                  onDismiss={handleDismiss}
                />
              )}
            </div>
          )
        })}

        {/* 로딩 애니메이션 */}
        {isLoading && (
          <div className="flex items-end gap-2 px-4 justify-start">
            <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-sm flex-shrink-0">
              🤖
            </div>
            <div className="bg-white shadow-sm border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1">
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: '300ms' }}
                />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* 입력창 */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="메시지를 입력하세요... (Enter: 전송, Shift+Enter: 줄바꿈)"
            rows={3}
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-400 resize-none"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="px-4 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            전송
          </button>
        </div>
      </div>
    </div>
  )
}
