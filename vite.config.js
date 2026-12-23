import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `vite build --mode single` produces one self-contained index.html
export default defineConfig(({ mode }) => ({
  base: './', // works on any host or sub-folder
  plugins: [react(), mode === 'single' && viteSingleFile()],
}))
