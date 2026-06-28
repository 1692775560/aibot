import { DIFY_CONFIG, getUserId } from '../config'
import type {
  AppInfo,
  AppParameters,
  ChatCompletionResponse,
  ChatFile,
  Conversation,
  ConversationsResponse,
  FileUploadResponse,
  Message,
  MessagesResponse,
  Rating,
  SuggestedQuestionsResponse,
} from '../types/dify'

const BASE_URL = DIFY_CONFIG.baseUrl
const API_KEY = DIFY_CONFIG.apiKey

function getHeaders(json = true): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${API_KEY}`,
  }
  if (json) {
    headers['Content-Type'] = 'application/json'
  }
  return headers
}

/** 获取应用信息 */
export async function getAppInfo(): Promise<AppInfo> {
  const res = await fetch(`${BASE_URL}/info`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error(`获取应用信息失败: ${res.status}`)
  return res.json()
}

/** 获取应用参数 */
export async function getAppParameters(): Promise<AppParameters> {
  const res = await fetch(`${BASE_URL}/parameters`, {
    headers: getHeaders(),
  })
  if (!res.ok) throw new Error(`获取应用参数失败: ${res.status}`)
  return res.json()
}

/** 发送消息 - 阻塞模式 */
export async function sendChatMessageBlocking(params: {
  query: string
  conversationId?: string
  inputs?: Record<string, any>
  files?: ChatFile[]
}): Promise<ChatCompletionResponse> {
  const user = getUserId()
  const res = await fetch(`${BASE_URL}/chat-messages`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      query: params.query,
      inputs: params.inputs || {},
      response_mode: 'blocking',
      user,
      conversation_id: params.conversationId || '',
      files: params.files || [],
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `发送消息失败: ${res.status}`)
  }
  return res.json()
}

/** 发送消息 - 流式模式 (SSE) */
export async function sendChatMessageStreaming(
  params: {
    query: string
    conversationId?: string
    inputs?: Record<string, any>
    files?: ChatFile[]
  },
  callbacks: {
    onMessage: (chunk: string, taskId: string, messageId: string) => void
    onMessageEnd: (conversationId: string, messageId: string, metadata: any) => void
    onError: (error: string) => void
  },
  signal?: AbortSignal,
): Promise<void> {
  const user = getUserId()
  const res = await fetch(`${BASE_URL}/chat-messages`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      query: params.query,
      inputs: params.inputs || {},
      response_mode: 'streaming',
      user,
      conversation_id: params.conversationId || '',
      files: params.files || [],
    }),
    signal,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `发送消息失败: ${res.status}`)
  }

  if (!res.body) throw new Error('No response body')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data: ')) continue
      const data = trimmed.substring(6)
      if (data === '[DONE]') continue

      try {
        const event = JSON.parse(data)
        switch (event.event) {
          case 'message':
          case 'agent_message':
            callbacks.onMessage(event.answer || '', event.task_id, event.message_id)
            break
          case 'message_end':
            callbacks.onMessageEnd(
              event.conversation_id,
              event.id,
              event.metadata,
            )
            break
          case 'error':
            callbacks.onError(event.message || '未知错误')
            break
          case 'ping':
            break
          default:
            break
        }
      } catch (e) {
        // 忽略解析错误
      }
    }
  }
}

/** 停止生成 */
export async function stopGeneration(taskId: string): Promise<void> {
  const user = getUserId()
  await fetch(`${BASE_URL}/chat-messages/${taskId}/stop`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ user }),
  })
}

/** 获取会话列表 */
export async function getConversations(
  limit = 20,
  lastId?: string,
): Promise<ConversationsResponse> {
  const user = getUserId()
  let url = `${BASE_URL}/conversations?user=${encodeURIComponent(user)}&limit=${limit}&sort_by=-updated_at`
  if (lastId) url += `&last_id=${lastId}`
  const res = await fetch(url, { headers: getHeaders() })
  if (!res.ok) throw new Error(`获取会话列表失败: ${res.status}`)
  return res.json()
}

/** 删除会话 */
export async function deleteConversation(conversationId: string): Promise<void> {
  const user = getUserId()
  const res = await fetch(`${BASE_URL}/conversations/${conversationId}`, {
    method: 'DELETE',
    headers: getHeaders(),
    body: JSON.stringify({ user }),
  })
  if (!res.ok) throw new Error(`删除会话失败: ${res.status}`)
}

/** 重命名会话 */
export async function renameConversation(
  conversationId: string,
  name: string,
  autoGenerate = false,
): Promise<Conversation> {
  const user = getUserId()
  const res = await fetch(`${BASE_URL}/conversations/${conversationId}/name`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, auto_generate: autoGenerate, user }),
  })
  if (!res.ok) throw new Error(`重命名会话失败: ${res.status}`)
  return res.json()
}

/** 获取会话历史消息 */
export async function getMessages(
  conversationId: string,
  limit = 20,
  firstId?: string,
): Promise<MessagesResponse> {
  const user = getUserId()
  let url = `${BASE_URL}/messages?user=${encodeURIComponent(user)}&conversation_id=${conversationId}&limit=${limit}`
  if (firstId) url += `&first_id=${firstId}`
  const res = await fetch(url, { headers: getHeaders() })
  if (!res.ok) throw new Error(`获取消息历史失败: ${res.status}`)
  return res.json()
}

/** 消息反馈 */
export async function messageFeedback(
  messageId: string,
  rating: Rating,
  content?: string,
): Promise<void> {
  const user = getUserId()
  const res = await fetch(`${BASE_URL}/messages/${messageId}/feedbacks`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      rating: rating === null ? 'null' : rating,
      user,
      content: content || '',
    }),
  })
  if (!res.ok) throw new Error(`消息反馈失败: ${res.status}`)
}

/** 获取建议问题 */
export async function getSuggestedQuestions(
  messageId: string,
): Promise<SuggestedQuestionsResponse> {
  const user = getUserId()
  const res = await fetch(
    `${BASE_URL}/messages/${messageId}/suggested?user=${encodeURIComponent(user)}`,
    { headers: getHeaders() },
  )
  if (!res.ok) throw new Error(`获取建议问题失败: ${res.status}`)
  return res.json()
}

/** 上传文件 */
export async function uploadFile(file: File): Promise<FileUploadResponse> {
  const user = getUserId()
  const formData = new FormData()
  formData.append('file', file)
  formData.append('user', user)
  const res = await fetch(`${BASE_URL}/files/upload`, {
    method: 'POST',
    headers: getHeaders(false),
    body: formData,
  })
  if (!res.ok) throw new Error(`文件上传失败: ${res.status}`)
  return res.json()
}
