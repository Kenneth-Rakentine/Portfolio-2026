import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/Portfolio-2026/',
  build: { outDir: 'build', target: 'es2020' },
  server: { open: true, port: 3000 },
})
