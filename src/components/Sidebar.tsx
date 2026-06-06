'use client'

import { useState } from 'react'
import type { KnowledgeItem, KnowledgeStore, KnowledgeType } from '@/types'

interface Props {
  knowledge: KnowledgeStore
  onAdd: (type: KnowledgeType, title: string, content: string) => Promise<void>
  onUpdate: (id: string, title: string, content: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onClearAll: () => Promise<void>
  totalCount: number
}

const TABS: { key: KnowledgeType; label: string }[] = [
  { key: 'DOC', label: 'DOC' },
  { key: 'RULE', label: 'RULE' },
  { key: 'CASE', label: 'CASE' },
  { key: 'PREFERENCE', label: 'PREF' },
]

export default function Sidebar({
  knowledge,
  onAdd,
  onUpdate,
  onDelete,
  onClearAll,
  totalCount,
}: Props) {
  const [activeTab, setActiveTab] = useState<KnowledgeType>('DOC')
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [adding, setAdding] = useState(false)

  const items = knowledge[activeTab] ?? []

  const handleAdd = async () => {
    if (!newTitle.trim() || !newContent.trim()) return
    setAdding(true)
    await onAdd(activeTab, newTitle.trim(), newContent.trim())
    setNewTitle('')
    setNewContent('')
    setAdding(false)
  }

  const startEdit = (item: KnowledgeItem) => {
    setEditingId(item.id)
    setEditTitle(item.title)
    setEditContent(item.content)
  }

  const handleUpdate = async () => {
    if (!editingId || !editTitle.trim() || !editContent.trim()) return
    await onUpdate(editingId, editTitle.trim(), editContent.trim())
    setEditingId(null)
  }

  const handleClearAll = async () => {
    if (!confirm('모든 지식을 삭제하시겠습니까?')) return
    await onClearAll()
  }

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* 헤더 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">지식 관리</h2>
          <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full font-medium">
            {totalCount}개
          </span>
        </div>
        <button
          onClick={handleClearAll}
          className="mt-2 w-full text-xs text-red-500 hover:text-red-700 hover:bg-red-50 py-1 rounded transition-colors"
        >
          전체 초기화
        </button>
      </div>

      {/* 탭 */}
      <div className="flex border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.key
                ? 'border-b-2 border-purple-600 text-purple-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            <span className="ml-1 text-gray-400">
              ({(knowledge[tab.key] ?? []).length})
            </span>
          </button>
        ))}
      </div>

      {/* 항목 목록 */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-2">
        {items.length === 0 && (
          <p className="text-center text-xs text-gray-400 mt-8">항목이 없습니다</p>
        )}
        {items.map((item) => (
          <div key={item.id} className="border border-gray-100 rounded-lg p-2 bg-gray-50">
            {editingId === item.id ? (
              <div className="space-y-1">
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-purple-400"
                />
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={3}
                  className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-purple-400 resize-none"
                />
                <div className="flex gap-1">
                  <button
                    onClick={handleUpdate}
                    className="flex-1 text-xs bg-purple-600 text-white rounded py-1 hover:bg-purple-700"
                  >
                    저장
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="flex-1 text-xs bg-gray-200 text-gray-600 rounded py-1 hover:bg-gray-300"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs font-medium text-gray-800 truncate">{item.title}</p>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.content}</p>
                <div className="flex gap-1 mt-1">
                  <button
                    onClick={() => startEdit(item)}
                    className="text-xs text-blue-500 hover:text-blue-700"
                  >
                    수정
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    삭제
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* 추가 폼 */}
      <div className="p-3 border-t border-gray-200 space-y-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="제목"
          className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-purple-400"
        />
        <textarea
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="내용"
          rows={3}
          className="w-full text-xs border border-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-purple-400 resize-none"
        />
        <button
          onClick={handleAdd}
          disabled={adding || !newTitle.trim() || !newContent.trim()}
          className="w-full text-xs bg-purple-600 text-white rounded py-1.5 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {adding ? '추가 중...' : '+ 추가'}
        </button>
      </div>
    </div>
  )
}
