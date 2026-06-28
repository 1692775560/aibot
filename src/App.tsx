import { useEffect, useRef, useCallback } from 'react'
import { useChat } from './hooks/useChat'
import Sidebar from './components/Sidebar'
import MessageItem from './components/MessageItem'
import MessageInput from './components/MessageInput'
import Welcome from './components/Welcome'
import type { Rating } from './types/dify'
import './App.css'

function App() {
  const {
    conversations,
    currentConversationId,
    messages,
    isSending,
    loadingConversations,
    loadConversations,
    switchConversation,
    newConversation,
    deleteConversation,
    renameConversation,
    sendMessage,
    stopGenerating,
    handleFeedback: submitFeedback,
    fetchSuggestedQuestions,
  } = useChat()

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 初始加载会话列表
  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const onFeedback = useCallback(
    (messageId: string, rating: Rating) => {
      submitFeedback(messageId, rating)
    },
    [submitFeedback],
  )

  const handleSuggestedQuestion = useCallback(
    (question: string) => {
      sendMessage(question)
    },
    [sendMessage],
  )

  return (
    <div className="app-layout">
      <Sidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        loading={loadingConversations}
        onNewChat={newConversation}
        onSwitchChat={switchConversation}
        onDeleteChat={deleteConversation}
        onRenameChat={renameConversation}
      />
      <div className="chat-area">
        <div className="chat-header">
          <span className="chat-header-title">
            {currentConversationId
              ? conversations.find((c) => c.id === currentConversationId)?.name || '对话'
              : '新对话'}
          </span>
        </div>
        <div className="messages-container">
          {messages.length === 0 ? (
            <Welcome onSuggestionClick={handleSuggestedQuestion} />
          ) : (
            <div className="messages-list">
              {messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  onFeedback={onFeedback}
                  onSuggestedQuestion={handleSuggestedQuestion}
                  onFetchSuggestions={fetchSuggestedQuestions}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
        <MessageInput
          onSend={sendMessage}
          onStop={stopGenerating}
          isSending={isSending}
        />
      </div>
    </div>
  )
}

export default App
