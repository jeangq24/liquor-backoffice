import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

const resolveDir = (relativePath: string): string => {
  return path.resolve(path.dirname(new URL(import.meta.url).pathname), relativePath)
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolveDir('./src'),
    },
  },
})
