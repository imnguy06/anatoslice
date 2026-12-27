import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { proofModule } from './scripts/slice-index.ts'

const slug = (process.env.VITE_BASE_PATH ?? 'anatoslice').replace(/^\/+|\/+$/g, '')
export default defineConfig({
  base: slug ? '/' + slug + '/' : '/',
  plugins: [react(), tailwindcss(), proofModule()],
  // The optional VTP reader included in the Cornerstone entry point pulls
  // xmlbuilder2 into a browser build. Do not leave its Node imports undefined.
  resolve: {
    alias: [
      { find: /^events$/, replacement: '@jspm/core/nodelibs/events' },
      { find: /^url$/, replacement: fileURLToPath(new URL('./scripts/xml-url.mjs', import.meta.url)) },
    ],
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1900,
    license: { fileName: 'third-party.txt' },
  },
})
