import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Local development runs at "/". Production builds use the GitHub Pages
// repository path by default. Override with VITE_BASE_PATH if hosting elsewhere.
export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/' : (process.env.VITE_BASE_PATH ?? '/3D-Art-portfolio/'),
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    // The 1 MB model-viewer/Three.js chunk is an intentional lazy chunk fetched
    // only when #explore-3d approaches the viewport; don't warn about its size.
    chunkSizeWarningLimit: 1100,
  },
}))
