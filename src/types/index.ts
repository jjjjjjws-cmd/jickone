export type KnowledgeType = 'DOC' | 'RULE' | 'CASE' | 'PREFERENCE'

export interface KnowledgeItem {
  id: string
  user_id: string
  type: KnowledgeType
  title: string
  content: string
  created_at: string
}

export interface Message {
  id: string
  user_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface SuggestionData {
  content: string
  messageId: string
}

export type KnowledgeStore = Record<KnowledgeType, KnowledgeItem[]>
