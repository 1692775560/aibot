// Dify API 类型定义

export type ResponseMode = 'streaming' | 'blocking'

export type Rating = 'like' | 'dislike' | null

export interface ChatFile {
  type: string
  transfer_method: 'remote_url' | 'local_file'
  url?: string
  upload_file_id?: string
}

export interface AppInfo {
  name: string
  description: string
  tags: string[]
  mode: string
  author_name: string
}

export interface AppParameters {
  opening_statement: string
  suggested_questions: string[]
  suggested_questions_after_answer: {
    enabled: boolean
  }
  speech_to_text: {
    enabled: boolean
  }
  text_to_speech: {
    enabled: boolean
  } | null
  retriever_resource: {
    enabled: boolean
  }
  annotation_reply: {
    enabled: boolean
  }
  user_input_form: any[]
  file_upload: {
    enabled: boolean
    number_limits: number
    allowed_file_types: string[]
    allowed_file_extensions: string[]
  } | null
}

export interface Conversation {
  id: string
  name: string
  inputs: Record<string, any>
  status: string
  introduction: string
  created_at: number
  updated_at: number
}

export interface ConversationsResponse {
  data: Conversation[]
  has_more: boolean
  limit: number
}

export interface Message {
  id: string
  conversation_id: string
  query: string
  answer: string
  message_files: any[]
  feedback: {
    rating: Rating
  } | null
  created_at: number
  role: 'user' | 'assistant'
}

export interface MessagesResponse {
  data: Message[]
  has_more: boolean
  limit: number
}

export interface ChatCompletionResponse {
  event: 'message'
  task_id: string
  id: string
  message_id: string
  conversation_id: string
  mode: 'chat'
  answer: string
  metadata: {
    usage: Usage
    retriever_resources: RetrieverResource[]
  }
  created_at: number
}

export interface Usage {
  prompt_tokens: number
  completion_tokens: number
  total_tokens: number
  latency: number
}

export interface RetrieverResource {
  position: number
  dataset_id: string
  dataset_name: string
  document_id: string
  document_name: string
  segment_id: string
  score: number
  content: string
}

// SSE 事件类型
export interface MessageEvent {
  event: 'message'
  task_id: string
  message_id: string
  conversation_id: string
  answer: string
  created_at: number
}

export interface MessageEndEvent {
  event: 'message_end'
  id: string
  conversation_id: string
  metadata: {
    usage: Usage
    retriever_resources: RetrieverResource[]
  }
}

export interface ErrorEvent {
  event: 'error'
  task_id: string
  message_id: string
  status: number
  code: string
  message: string
}

export interface PingEvent {
  event: 'ping'
}

export interface FileUploadResponse {
  id: string
  name: string
  size: number
  extension: string
  mime_type: string
  created_by: string
  created_at: number
}

export interface SuggestedQuestionsResponse {
  result: string
  data: string[]
}
