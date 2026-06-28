import { useState } from 'react'
import type { Conversation } from '../types/dify'

interface SidebarProps {
  conversations: Conversation[]
  currentConversationId: string
  loading: boolean
  onNewChat: () => void
  onSwitchChat: (id: string) => void
  onDeleteChat: (id: string) => void
  onRenameChat: (id: string, name: string) => void
}

export default function Sidebar({
  conversations,
  currentConversationId,
  loading,
  onNewChat,
  onSwitchChat,
  onDeleteChat,
  onRenameChat,
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string>('')
  const [editName, setEditName] = useState('')
  const [menuOpenId, setMenuOpenId] = useState<string>('')

  const startEdit = (conv: Conversation) => {
    setEditingId(conv.id)
    setEditName(conv.name)
    setMenuOpenId('')
  }

  const confirmRename = () => {
    if (editName.trim() && editingId) {
      onRenameChat(editingId, editName.trim())
    }
    setEditingId('')
    setEditName('')
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    } else if (days === 1) {
      return '昨天'
    } else if (days < 7) {
      return `${days}天前`
    }
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">
          <span className="bot-icon">🤖</span>
          <span>小爱同学</span>
        </div>
      </div>

      <button className="new-chat-btn" onClick={onNewChat}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        新建对话
      </button>

      <div className="conversation-list">
        {loading && (
          <div className="conv-loading">
            <div className="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        {!loading && conversations.length === 0 && (
          <div className="conv-empty">暂无对话记录</div>
        )}
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`conversation-item ${currentConversationId === conv.id ? 'active' : ''}`}
            onClick={() => onSwitchChat(conv.id)}
          >
            {editingId === conv.id ? (
              <input
                className="conv-rename-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={confirmRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') confirmRename()
                  if (e.key === 'Escape') setEditingId('')
                }}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <div className="conv-info">
                  <div className="conv-name">{conv.name || '新对话'}</div>
                  <div className="conv-time">{formatTime(conv.updated_at)}</div>
                </div>
                <button
                  className="conv-menu-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setMenuOpenId(menuOpenId === conv.id ? '' : conv.id)
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="5" r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="12" cy="19" r="1.5" />
                  </svg>
                </button>
                {menuOpenId === conv.id && (
                  <div className="conv-menu" onClick={(e) => e.stopPropagation()}>
                    <button className="conv-menu-item" onClick={() => startEdit(conv)}>
                      重命名
                    </button>
                    <button
                      className="conv-menu-item danger"
                      onClick={() => {
                        onDeleteChat(conv.id)
                        setMenuOpenId('')
                      }}
                    >
                      删除
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
