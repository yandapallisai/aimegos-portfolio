import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const srcDir = fileURLToPath(new URL('./src/', import.meta.url))

// GitHub Pages serves this repo's main branch root at /aimegos-portfolio/.
// The source HTML entry lives in app/ (it loads /src/main.jsx, aliased to ./src),
// and production builds are written to the repository root (index.html + assets/)
// so main itself is the deployed site. The dev server keeps using / as its base.
export default defineConfig(({ command }) => ({
  root: 'app',
  base: command === 'build' ? '/aimegos-portfolio/' : '/',
  plugins: [react()],
  resolve: {
    alias: [{ find: /^\/src\//, replacement: srcDir }],
  },
  server: {
    fs: { allow: ['..'] },
  },
  build: {
    outDir: '..',
    emptyOutDir: false,
    chunkSizeWarningLimit: 1500,
  },
}))
