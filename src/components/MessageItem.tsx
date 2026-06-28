import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../hooks/useChat'
import type { Rating } from '../types/dify'

interface MessageItemProps {
  message: ChatMessage
  onFeedback: (messageId: string, rating: Rating) => void
  onSuggestedQuestion: (question: string) => void
  onFetchSuggestions: (messageId: string) => Promise<string[]>
}

export default function MessageItem({
  message,
  onFeedback,
  onSuggestedQuestion,
  onFetchSuggestions,
}: MessageItemProps) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const isUser = message.role === 'user'

  const handleLike = () => {
    if (!message.id.startsWith('assistant-') && message.id.includes('-answer')) return
    const newRating: Rating = message.feedback === 'like' ? null : 'like'
    onFeedback(message.id, newRating)
  }

  const handleDislike = () => {
    const newRating: Rating = message.feedback === 'dislike' ? null : 'dislike'
    onFeedback(message.id, newRating)
  }

  const handleShowSuggestions = async () => {
    if (!showSuggestions && !message.suggestedQuestions) {
      await onFetchSuggestions(message.id)
    }
    setShowSuggestions(!showSuggestions)
  }

  return (
    <div className={`message-item ${isUser ? 'message-user' : 'message-assistant'} fade-in`}>
      <div className="message-avatar">
        {isUser ? (
          <div className="avatar-user">我</div>
        ) : (
          <div className="avatar-bot">AI</div>
        )}
      </div>
      <div className="message-content-wrapper">
        <div className="message-role">{isUser ? '用户' : '小爱同学'}</div>
        <div className="message-content">
          {message.content ? (
            isUser ? (
              <div className="message-text">{message.content}</div>
            ) : (
              <div className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>
            )
          ) : message.isStreaming ? (
            <div className="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          ) : null}
          {message.isStreaming && message.content && <span className="typing-cursor" />}
        </div>
        {!isUser && !message.isStreaming && message.content && (
          <div className="message-actions">
            <button
              className={`action-btn ${message.feedback === 'like' ? 'active' : ''}`}
              onClick={handleLike}
              title="点赞"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 10v12M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
              </svg>
            </button>
            <button
              className={`action-btn ${message.feedback === 'dislike' ? 'active' : ''}`}
              onClick={handleDislike}
              title="点踩"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 14V2M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
              </svg>
            </button>
            <button
              className="action-btn"
              onClick={() => navigator.clipboard.writeText(message.content)}
              title="复制"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
            <button
              className="action-btn"
              onClick={handleShowSuggestions}
              title="建议问题"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
              </svg>
            </button>
          </div>
        )}
        {showSuggestions && message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
          <div className="suggested-questions">
            {message.suggestedQuestions.map((q, i) => (
              <button
                key={i}
                className="suggested-question-btn"
                onClick={() => onSuggestedQuestion(q)}
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
