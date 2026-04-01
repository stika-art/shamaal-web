import { defineConfig } from 'vite'

export default defineConfig({
  // Задаем базовый путь равный имени репозитория
  base: '/shamaal-web/', 
  build: {
    outDir: 'dist',
  }
})
