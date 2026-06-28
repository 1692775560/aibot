# 🤖 Dify Chatbot - 小爱同学

基于 [Dify](https://dify.ai/) API 构建的 React 聊天机器人 Web 应用,支持流式对话、会话管理、消息反馈等功能。

## ✨ 功能特性

### 核心功能
- 💬 **流式对话** - 基于 SSE (Server-Sent Events) 的流式响应,打字机效果实时显示 AI 回复
- 📋 **会话管理** - 新建、切换、重命名、删除会话,完整的多会话支持
- 📜 **历史消息** - 加载和查看会话历史记录,无缝衔接上下文
- ⏹️ **停止生成** - 随时停止正在生成的回复,避免等待
- 👍 **消息反馈** - 点赞/点踩 AI 回复,帮助优化模型表现
- 📋 **复制消息** - 一键复制 AI 回复内容到剪贴板

### UI/UX
- 📝 **Markdown 渲染** - 支持代码块、列表、表格、链接等富文本格式
- 💡 **建议问题** - 获取下一轮建议问题(需 Dify 应用启用该功能)
- 🎨 **响应式设计** - 适配桌面和移动端
- ⌨️ **快捷键** - Enter 发送,Shift+Enter 换行
- 🔄 **自动滚动** - 新消息自动滚动到底部

## 🛠️ 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.3 | UI 框架 |
| TypeScript | 5.6 | 类型安全 |
| Vite | 5.4 | 构建工具 |
| react-markdown | 9.0 | Markdown 渲染 |
| remark-gfm | 4.0 | GitHub Flavored Markdown 支持 |

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装与运行

```bash
# 克隆仓库
git clone git@github.com:1692775560/aibot.git
cd aibot

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173 即可使用。

### 构建生产版本

```bash
npm run build    # 构建到 dist/
npm run preview  # 本地预览生产版本
```

## ⚙️ 配置说明

### API 配置

API 配置位于 `src/config.ts`:

```typescript
export const DIFY_CONFIG = {
  baseUrl: '/v1',                              // 通过 Vite 代理转发
  apiKey: 'app-pRCNyIznWgGClBnUOG2TAkkZ',     // Dify API Key
  user: 'user-xxx',                            // 用户标识(自动生成并持久化)
}
```

如需使用自己的 Dify 应用,替换 `apiKey` 即可。

### Vite 代理配置

`vite.config.ts` 中配置了代理将 `/v1` 请求转发到 `https://api.dify.ai`:

```typescript
proxy: {
  '/v1': {
    target: 'https://api.dify.ai',
    changeOrigin: true,
    secure: false,
    agent: difyAgent,  // 自定义 https.Agent
  },
}
```

> **关于 TLS 代理**:如果运行环境有 aTrust 等安全代理拦截 HTTPS 连接,已通过自定义 `https.Agent` (`rejectUnauthorized: false`) 跳过证书验证。

## 📡 API 端点

本项目调用的 Dify API 端点:

| 功能 | 方法 | 路径 |
|------|------|------|
| 发送消息(流式) | POST | `/chat-messages` |
| 停止生成 | POST | `/chat-messages/:task_id/stop` |
| 获取会话列表 | GET | `/conversations` |
| 删除会话 | DELETE | `/conversations/:conversation_id` |
| 重命名会话 | POST | `/conversations/:conversation_id/name` |
| 获取历史消息 | GET | `/messages` |
| 消息反馈 | POST | `/messages/:message_id/feedbacks` |
| 建议问题 | GET | `/messages/:message_id/suggested` |
| 应用信息 | GET | `/info` |
| 应用参数 | GET | `/parameters` |

## 📁 项目结构

```
src/
├── components/
│   ├── Sidebar.tsx         # 侧边栏(会话列表、新建/删除/重命名)
│   ├── MessageItem.tsx     # 消息项(Markdown 渲染、反馈、操作按钮)
│   ├── MessageInput.tsx    # 消息输入框(支持快捷键)
│   └── Welcome.tsx         # 欢迎页(建议问题)
├── hooks/
│   └── useChat.ts          # 聊天状态管理(SSE 流式、会话切换等)
├── services/
│   └── difyApi.ts          # Dify API 封装
├── types/
│   └── dify.ts             # TypeScript 类型定义
├── config.ts               # API 配置
├── App.tsx                 # 主应用组件
├── App.css                 # 应用样式
├── index.css              # 全局样式与主题变量
└── main.tsx               # 应用入口
```

## 🎯 使用说明

1. **开始对话**:在输入框输入消息,按 Enter 发送
2. **新建会话**:点击侧边栏"新建对话"按钮
3. **切换会话**:点击侧边栏的会话项
4. **管理会话**:鼠标悬停在会话项上,点击菜单按钮(⋮)可重命名或删除
5. **停止生成**:AI 回复过程中,点击"停止生成"按钮可中断
6. **消息反馈**:点击 AI 回复下方的点赞/点踩按钮
7. **复制内容**:点击复制按钮复制 AI 回复

## 📄 License

MIT
