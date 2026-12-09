import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site from /aimegos-portfolio/, so production builds
// need that base path. The dev server keeps using /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/aimegos-portfolio/' : '/',
  plugins: [react()],
}))
