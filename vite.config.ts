import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { installApi } from './mock/api'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'workshop-api',
      configureServer: installApi,
      configurePreviewServer: installApi,
    },
  ],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})
