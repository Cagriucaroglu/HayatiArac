/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // Dev'de /api istekleri aynı origin'den çıkıyormuş gibi API'ye iletilir; bu sayede CORS gerekmez.
    // Docker Compose, API'yi Nginx üzerinden localhost:8080 adresinde yayınlar.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
      },
      // SignalR hub'ları (/hubs/messaging, /hubs/notifications); ws: WebSocket yükseltmesini de iletir.
      '/hubs': {
        target: 'http://localhost:8080',
        ws: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
  },
})
