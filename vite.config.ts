/**
 * Stub vite config for shadcn/ui CLI framework detection.
 * electron-vite uses electron.vite.config.ts — this file is NOT used by the build.
 * shadcn reads this to resolve the "@" alias → src/renderer/src.
 */
import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/renderer/src')
    }
  }
})
