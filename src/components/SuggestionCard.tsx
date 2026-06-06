'use client'

import type { SuggestionData } from '@/types'

interface Props {
  suggestion: SuggestionData
  onSave: (content: string) => void
  onDismiss: (messageId: string) => void
}

export default function SuggestionCard({ suggestion, onSave, onDismiss }: Props) {
  return (
    <div className="mx-4 my-2 p-3 border border-purple-200 bg-purple-50 rounded-lg">
      <div className="flex items-start gap-2">
        <span className="text-purple-600 text-sm font-medium">💡 학습 제안</span>
      </div>
      <p className="mt-1 text-sm text-gray-700">
        <span className="font-medium">"{suggestion.content}"</span>
        <span className="text-gray-500"> 규칙으로 저장할까요?</span>
      </p>
      <div className="mt-2 flex gap-2">
        <button
          onClick={() => onSave(suggestion.content)}
          className="px-3 py-1 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
        >
          저장
        </button>
        <button
          onClick={() => onDismiss(suggestion.messageId)}
          className="px-3 py-1 text-xs bg-gray-200 text-gray-600 rounded hover:bg-gray-300 transition-colors"
        >
          무시
        </button>
      </div>
    </div>
  )
}
