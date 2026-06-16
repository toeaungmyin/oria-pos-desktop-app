import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

const sharedAlias = {
  '@shared': resolve('src/shared'),
  '@resources': resolve('resources')
}

export default defineConfig({
  main: {
    resolve: {
      alias: sharedAlias
    },
    build: {
      rollupOptions: {
        external: ['@prisma/client', '@prisma/adapter-better-sqlite3', 'better-sqlite3']
      }
    }
  },
  preload: {
    resolve: {
      alias: sharedAlias
    }
  },
  renderer: {
    resolve: {
      alias: {
        ...sharedAlias,
        '@renderer': resolve('src/renderer/src'),
        '@': resolve('src/renderer/src')
      }
    },
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/routes',
        generatedRouteTree: './src/routeTree.gen.ts'
      }),
      react(),
      tailwindcss()
    ]
  }
})
