import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { codeInspectorPlugin } from 'code-inspector-plugin'
import i18nMark from './plugins/vite-plugin-i18n-mark.js'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: '127.0.0.1',
  },
  plugins: [
    codeInspectorPlugin({
      bundler: 'vite',
    }),
    i18nMark(),
    react(),
  ],
})
