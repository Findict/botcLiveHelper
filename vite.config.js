import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // Relative asset paths, so the build works at a custom domain root and under /botcLiveHelper/
  base: './',
  plugins: [vue()],
})
