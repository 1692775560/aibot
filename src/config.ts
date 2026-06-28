// Dify API 配置
// 使用 Vite 代理: /v1 -> https://api.dify.ai/v1
// 代理使用自定义 https.Agent 跳过 aTrust 的 TLS 证书验证
export const DIFY_CONFIG = {
  baseUrl: '/v1',
  apiKey: 'app-pRCNyIznWgGClBnUOG2TAkkZ',
  user: 'user-' + Math.random().toString(36).substring(2, 11),
}

export function getUserId(): string {
  let userId = localStorage.getItem('dify_user_id')
  if (!userId) {
    userId = DIFY_CONFIG.user
    localStorage.setItem('dify_user_id', userId)
  }
  return userId
}
