import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const slug = (process.env.VITE_BASE_PATH ?? 'anatoslice').replace(/^\/+|\/+$/g, '')
export default defineConfig({
  base: slug ? '/' + slug + '/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1900,
    license: { fileName: 'third-party.txt' },
  },
})
