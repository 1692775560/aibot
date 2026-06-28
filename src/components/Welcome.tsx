interface WelcomeProps {
  onSuggestionClick: (question: string) => void
}

const defaultSuggestions = [
  '你好，请介绍一下你自己',
  '帮我写一首关于春天的诗',
  '解释一下什么是机器学习',
  '给我推荐几本好书',
]

export default function Welcome({ onSuggestionClick }: WelcomeProps) {
  return (
    <div className="welcome-container">
      <div className="welcome-icon">🤖</div>
      <h1 className="welcome-title">小爱同学</h1>
      <p className="welcome-subtitle">你好！我是小爱同学，有什么可以帮助你的吗？</p>
      <div className="welcome-suggestions">
        {defaultSuggestions.map((s, i) => (
          <button
            key={i}
            className="welcome-suggestion-btn"
            onClick={() => onSuggestionClick(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
