import { useState, useCallback, useRef } from 'react'
import {
  sendChatMessageStreaming,
  sendChatMessageBlocking,
  stopGeneration,
  getConversations,
  getMessages,
  deleteConversation as apiDeleteConversation,
  renameConversation,
  messageFeedback,
  getSuggestedQuestions,
} from '../services/difyApi'
import type { Conversation, Message, Rating } from '../types/dify'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  conversationId?: string
  createdAt: number
  isStreaming?: boolean
  feedback?: Rating
  suggestedQuestions?: string[]
}

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string>('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [loadingConversations, setLoadingConversations] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const taskIdRef = useRef<string>('')
  const abortControllerRef = useRef<AbortController | null>(null)

  /** 加载会话列表 */
  const loadConversations = useCallback(async () => {
    setLoadingConversations(true)
    try {
      const res = await getConversations(50)
      setConversations(res.data || [])
    } catch (e) {
      console.error('加载会话列表失败:', e)
    } finally {
      setLoadingConversations(false)
    }
  }, [])

  /** 加载会话历史消息 */
  const loadMessages = useCallback(async (conversationId: string) => {
    setLoadingMessages(true)
    try {
      const res = await getMessages(conversationId, 50)
      const msgs: ChatMessage[] = []
      const data = res.data || []
      // API 返回的是倒序,需要反转为正序
      for (let i = data.length - 1; i >= 0; i--) {
        const m = data[i]
        msgs.push({
          id: m.id,
          role: 'user',
          content: m.query,
          conversationId: m.conversation_id,
          createdAt: m.created_at,
          feedback: m.feedback?.rating || null,
        })
        msgs.push({
          id: m.id + '-answer',
          role: 'assistant',
          content: m.answer,
          conversationId: m.conversation_id,
          createdAt: m.created_at,
          feedback: m.feedback?.rating || null,
        })
      }
      setMessages(msgs)
    } catch (e) {
      console.error('加载消息失败:', e)
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  /** 切换会话 */
  const switchConversation = useCallback(
    async (conversationId: string) => {
      setCurrentConversationId(conversationId)
      await loadMessages(conversationId)
    },
    [loadMessages],
  )

  /** 新建会话 */
  const newConversation = useCallback(() => {
    setCurrentConversationId('')
    setMessages([])
  }, [])

  /** 删除会话 */
  const deleteConversation = useCallback(
    async (conversationId: string) => {
      try {
        await apiDeleteConversation(conversationId)
        setConversations((prev) => prev.filter((c) => c.id !== conversationId))
        if (currentConversationId === conversationId) {
          newConversation()
        }
      } catch (e) {
        console.error('删除会话失败:', e)
      }
    },
    [currentConversationId, newConversation],
  )

  /** 重命名会话 */
  const renameConv = useCallback(
    async (conversationId: string, name: string) => {
      try {
        await renameConversation(conversationId, name)
        setConversations((prev) =>
          prev.map((c) => (c.id === conversationId ? { ...c, name } : c)),
        )
      } catch (e) {
        console.error('重命名会话失败:', e)
      }
    },
    [],
  )

  /** 发送消息 (流式) */
  const sendMessage = useCallback(
    async (query: string) => {
      if (!query.trim() || isSending) return

      const userMsg: ChatMessage = {
        id: 'user-' + Date.now(),
        role: 'user',
        content: query,
        createdAt: Date.now(),
      }
      const assistantMsgId = 'assistant-' + Date.now()
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
        isStreaming: true,
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setIsSending(true)

      abortControllerRef.current = new AbortController()

      try {
        await sendChatMessageStreaming(
          {
            query,
            conversationId: currentConversationId,
          },
          {
            onMessage: (chunk, taskId, messageId) => {
              taskIdRef.current = taskId
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: m.content + chunk, conversationId: messageId }
                    : m,
                ),
              )
            },
            onMessageEnd: (conversationId, messageId, metadata) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: m.content,
                        isStreaming: false,
                        conversationId,
                        id: messageId || m.id,
                      }
                    : m,
                ),
              )
              if (conversationId && !currentConversationId) {
                setCurrentConversationId(conversationId)
              }
            },
            onError: (error) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: m.content || `❌ 错误: ${error}`,
                        isStreaming: false,
                      }
                    : m,
                ),
              )
            },
          },
          abortControllerRef.current.signal,
        )
      } catch (e: any) {
        if (e.name === 'AbortError') {
          // 用户主动停止
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: m.content || `❌ 发送失败: ${e.message}`,
                    isStreaming: false,
                  }
                : m,
            ),
          )
        }
      } finally {
        setIsSending(false)
        abortControllerRef.current = null
      }
    },
    [isSending, currentConversationId],
  )

  /** 停止生成 */
  const stopGenerating = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    if (taskIdRef.current) {
      try {
        await stopGeneration(taskIdRef.current)
      } catch (e) {
        console.error('停止生成失败:', e)
      }
    }
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)),
    )
    setIsSending(false)
  }, [])

  /** 消息反馈 */
  const handleFeedback = useCallback(
    async (messageId: string, rating: Rating) => {
      try {
        await messageFeedback(messageId, rating)
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, feedback: rating } : m)),
        )
      } catch (e) {
        console.error('消息反馈失败:', e)
      }
    },
    [],
  )

  /** 获取建议问题 */
  const fetchSuggestedQuestions = useCallback(async (messageId: string) => {
    try {
      const res = await getSuggestedQuestions(messageId)
      const questions = res.data || []
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, suggestedQuestions: questions } : m,
        ),
      )
      return questions
    } catch (e: any) {
      // 建议问题功能可能在 Dify 应用中未启用
      const errorMsg = e.message?.includes('Disabled')
        ? '建议问题功能未启用'
        : '获取建议问题失败'
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, suggestedQuestions: [errorMsg] } : m,
        ),
      )
      return []
    }
  }, [])

  return {
    conversations,
    currentConversationId,
    messages,
    isSending,
    loadingConversations,
    loadingMessages,
    loadConversations,
    loadMessages,
    switchConversation,
    newConversation,
    deleteConversation,
    renameConversation: renameConv,
    sendMessage,
    stopGenerating,
    handleFeedback,
    fetchSuggestedQuestions,
    setMessages,
  }
}
