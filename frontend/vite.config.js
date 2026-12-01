import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  base: (command === 'build' || isPreview) && process.env.VITE_GITHUB_PAGES === 'true'
    ? '/Veterinaria_api/'
    : '/',
  plugins: [react()],
}))
