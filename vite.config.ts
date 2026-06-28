import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import https from 'node:https'

// 兼容 aTrust 安全代理
// 使用显式 https.Agent 确保跳过 TLS 证书验证
const difyAgent = new https.Agent({
  rejectUnauthorized: false,
  keepAlive: true,
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/v1': {
        target: 'https://api.dify.ai',
        changeOrigin: true,
        secure: false,
        agent: difyAgent,
      },
    },
  },
})
