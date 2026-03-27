import pages from '@hono/vite-cloudflare-pages'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [pages()],
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        passes: 1,
      },
      mangle: false,
    },
  },
})
