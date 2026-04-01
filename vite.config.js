import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  // Замените 'repo-name' на название вашего репозитория на GitHub
  // Например, если ваш сайт будет по адресу username.github.io/shamaal, 
  // то base должен быть '/shamaal/'
  base: './', 
  build: {
    outDir: 'dist',
  }
})
