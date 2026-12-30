import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Local development runs at "/". Production builds use the GitHub Pages
// repository path by default. Override with VITE_BASE_PATH if hosting elsewhere.
export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/' : (process.env.VITE_BASE_PATH ?? '/nilanshu-portfolio/'),
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
  },
}))
