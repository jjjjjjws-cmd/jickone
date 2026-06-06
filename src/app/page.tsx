'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Sidebar from '@/components/Sidebar'
import ChatArea from '@/components/ChatArea'
import type { KnowledgeItem, KnowledgeStore, KnowledgeType, Message } from '@/types'

const EMPTY_STORE: KnowledgeStore = { DOC: [], RULE: [], CASE: [], PREFERENCE: [] }

function groupByType(items: KnowledgeItem[]): KnowledgeStore {
  const store: KnowledgeStore = { DOC: [], RULE: [], CASE: [], PREFERENCE: [] }
  items.forEach((item) => {
    if (store[item.type]) store[item.type].push(item)
  })
  return store
}

export default function Home() {
  const [knowledge, setKnowledge] = useState<KnowledgeStore>(EMPTY_STORE)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const streamingMsgRef = useRef<string>('')

  // 초기 데이터 로드
  useEffect(() => {
    const loadData = async () => {
      const [kRes, mRes] = await Promise.all([
        fetch('/api/knowledge'),
        fetch('/api/messages'),
      ])
      if (kRes.ok) {
        const items: KnowledgeItem[] = await kRes.json()
        setKnowledge(groupByType(items))
      }
      if (mRes.ok) {
        const msgs: Message[] = await mRes.json()
        setMessages(msgs)
      }
    }
    loadData()
  }, [])

  const totalKnowledgeCount = Object.values(knowledge).reduce(
    (sum, arr) => sum + arr.length,
    0
  )

  const handleSendMessage = useCallback(
    async (content: string) => {
      const userMsg: Message = {
        id: crypto.randomUUID(),
        user_id: 'default',
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, userMsg])
      setIsLoading(true)

      // 사용자 메시지 저장 (fire-and-forget)
      fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'user', content }),
      })

      const allMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      streamingMsgRef.current = ''
      const aiMsgId = crypto.randomUUID()
      const aiMsg: Message = {
        id: aiMsgId,
        user_id: 'default',
        role: 'assistant',
        content: '',
        created_at: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, aiMsg])

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: allMessages, knowledge }),
        })

        if (!res.body) throw new Error('No response body')

        const reader = res.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          streamingMsgRef.current += chunk
          const snapshot = streamingMsgRef.current
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, content: snapshot } : m))
          )
        }

        // AI 응답 저장
        await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'assistant', content: streamingMsgRef.current }),
        })
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId ? { ...m, content: '[오류가 발생했습니다]' } : m
          )
        )
      } finally {
        setIsLoading(false)
      }
    },
    [messages, knowledge]
  )

  const handleAddKnowledge = async (
    type: KnowledgeType,
    title: string,
    content: string
  ) => {
    const res = await fetch('/api/knowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, title, content }),
    })
    if (res.ok) {
      const item: KnowledgeItem = await res.json()
      setKnowledge((prev) => ({ ...prev, [type]: [...prev[type], item] }))
    }
  }

  const handleUpdateKnowledge = async (id: string, title: string, content: string) => {
    const res = await fetch('/api/knowledge', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, content }),
    })
    if (res.ok) {
      const updated: KnowledgeItem = await res.json()
      setKnowledge((prev) => {
        const store = { ...prev }
        store[updated.type] = store[updated.type].map((item) =>
          item.id === id ? updated : item
        )
        return store
      })
    }
  }

  const handleDeleteKnowledge = async (id: string) => {
    const res = await fetch(`/api/knowledge?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      setKnowledge((prev) => {
        const store: KnowledgeStore = { DOC: [], RULE: [], CASE: [], PREFERENCE: [] }
        for (const key of Object.keys(prev) as KnowledgeType[]) {
          store[key] = prev[key].filter((item) => item.id !== id)
        }
        return store
      })
    }
  }

  const handleClearAllKnowledge = async () => {
    const res = await fetch('/api/knowledge', { method: 'DELETE' })
    if (res.ok) setKnowledge(EMPTY_STORE)
  }

  const handleSaveSuggestion = async (content: string) => {
    await handleAddKnowledge(
      'RULE',
      `학습된 규칙 ${new Date().toLocaleDateString('ko-KR')}`,
      content
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 사이드바 */}
      <div
        className={`transition-all duration-300 overflow-hidden flex-shrink-0 ${
          sidebarOpen ? 'w-[280px]' : 'w-0'
        }`}
      >
        <div className="w-[280px] h-full">
          <Sidebar
            knowledge={knowledge}
            onAdd={handleAddKnowledge}
            onUpdate={handleUpdateKnowledge}
            onDelete={handleDeleteKnowledge}
            onClearAll={handleClearAllKnowledge}
            totalCount={totalKnowledgeCount}
          />
        </div>
      </div>

      {/* 채팅 영역 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 헤더 */}
        <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-600 text-lg leading-none"
            title="사이드바 토글"
          >
            ☰
          </button>
          <div className="flex items-center gap-2">
            <span className="text-lg">🤖</span>
            <h1 className="font-semibold text-gray-800">Employee AI</h1>
          </div>
          <button
            onClick={async () => {
              if (!confirm('대화를 모두 삭제하시겠습니까?')) return
              await fetch('/api/messages', { method: 'DELETE' })
              setMessages([])
            }}
            className="ml-auto text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            대화 초기화
          </button>
        </header>

        <ChatArea
          messages={messages}
          knowledge={knowledge}
          onSendMessage={handleSendMessage}
          onSaveSuggestion={handleSaveSuggestion}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
