import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  // Used by Vitest (npm test)
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    css: false
  }
})
