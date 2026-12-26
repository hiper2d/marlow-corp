import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Several can run beside each other (test/play.mjs --part), so each port has its own cache.
  cacheDir: `../node_modules/.vite/${process.env.CLIENT_PORT ?? 5173}`,
  plugins: [react()],
  server: { host: '127.0.0.1', port: Number(process.env.CLIENT_PORT ?? 5173), strictPort: true, proxy: { '/api': { target: `http://127.0.0.1:${process.env.PORT ?? 8787}`, changeOrigin: false } } },
})
